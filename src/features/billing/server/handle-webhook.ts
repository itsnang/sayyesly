import "server-only";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { captureServerEvent } from "@/lib/analytics/server";
import { CutluyEvent, CutluyPaymentStatus, cutluyPaymentSchema } from "@/lib/cutluy/client";
import { db } from "@/lib/db";
import { purchases } from "@/lib/db/schema";
import { PurchaseStatus } from "@/lib/enums";
import { logger } from "@/lib/logger";
import { isId } from "@/lib/validation";
import { amountMatchesCents } from "../utils/cutluy-webhook";

const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({ payment: cutluyPaymentSchema.partial({ qr_string: true, checkout_url: true, expires_at: true }) }),
});

export type WebhookOutcome = { status: number; message: string };

export type WebhookPurchase = {
  id: string;
  themeId: string | null;
  bundleId: string | null;
  amountCents: number;
  status: PurchaseStatus;
  cutluyPaymentId: string | null;
};

export type PaidAnalyticsTarget = { theme: string } | { bundle: string };

export type WebhookDeps = {
  findPurchase: (id: string) => Promise<WebhookPurchase | undefined>;
  markPaid: (purchaseId: string, cutluyPaymentId: string) => Promise<boolean>;
  closePending: (purchaseId: string, status: typeof PurchaseStatus.Expired | typeof PurchaseStatus.Failed) => Promise<void>;
  trackPaid: (target: PaidAnalyticsTarget) => Promise<void>;
  warn: (event: string, context: Record<string, string>) => void;
  error: (event: string, error: unknown, context: Record<string, string>) => void;
};

const defaultDeps: WebhookDeps = {
  findPurchase: (id) => db.query.purchases.findFirst({ where: eq(purchases.id, id) }),
  markPaid: async (purchaseId, cutluyPaymentId) => {
    const updated = await db
      .update(purchases)
      .set({ status: PurchaseStatus.Paid, paidAt: new Date(), cutluyPaymentId, updatedAt: new Date() })
      .where(and(eq(purchases.id, purchaseId), ne(purchases.status, PurchaseStatus.Paid)))
      .returning({ id: purchases.id });
    return updated.length > 0;
  },
  closePending: async (purchaseId, status) => {
    await db
      .update(purchases)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(purchases.id, purchaseId), eq(purchases.status, PurchaseStatus.Pending)));
  },
  trackPaid: async (target) => {
    if ("bundle" in target) {
      await captureServerEvent("bundle_paid", { bundle: target.bundle });
    } else {
      await captureServerEvent("theme_paid", { theme: target.theme });
    }
  },
  warn: (event, context) => logger.warn(event, context),
  error: (event, error, context) => logger.error(event, error, context),
};

/**
 * Applies one signature-verified CutLuy event. Idempotent: CutLuy retries
 * failed deliveries up to 8 times, and a repeat of an event already applied
 * changes nothing.
 */
export async function handleCutluyEvent(body: unknown, deps: WebhookDeps = defaultDeps): Promise<WebhookOutcome> {
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return { status: 400, message: "unrecognised event" };
  const { type, data } = parsed.data;
  const payment = data.payment;

  if (!payment.reference_id || !isId(payment.reference_id)) {
    return { status: 200, message: "not one of ours" };
  }
  const purchase = await deps.findPurchase(payment.reference_id);
  if (!purchase) return { status: 200, message: "unknown purchase" };
  // The event must be about the CutLuy payment we created for this Purchase.
  if (purchase.cutluyPaymentId && purchase.cutluyPaymentId !== payment.id) {
    deps.warn("cutluy_webhook.payment_id_mismatch", { purchaseId: purchase.id });
    return { status: 200, message: "payment id mismatch" };
  }

  switch (type) {
    case CutluyEvent.Completed: {
      if (payment.status !== CutluyPaymentStatus.Paid || payment.currency !== "USD" || !amountMatchesCents(payment.amount, purchase.amountCents)) {
        deps.warn("cutluy_webhook.amount_mismatch", { purchaseId: purchase.id, status: payment.status, currency: payment.currency });
        return { status: 200, message: "amount mismatch; not unlocked" };
      }
      try {
        const unlocked = await deps.markPaid(purchase.id, payment.id);
        // Emit once when the webhook actually unlocks the Theme or Bundle (not on retries or duplicate-purchase failures).
        if (unlocked) {
          if (purchase.bundleId) {
            await deps.trackPaid({ bundle: purchase.bundleId });
          } else if (purchase.themeId) {
            await deps.trackPaid({ theme: purchase.themeId });
          }
        }
      } catch (error) {
        // The one-paid-purchase-per-theme/bundle index: this Creator already owns it (paid twice).
        deps.error("cutluy_webhook.paid_update_failed", error, { purchaseId: purchase.id });
      }
      return { status: 200, message: "paid" };
    }
    case CutluyEvent.Expired:
    case CutluyEvent.Failed: {
      await deps.closePending(purchase.id, type === CutluyEvent.Expired ? PurchaseStatus.Expired : PurchaseStatus.Failed);
      return { status: 200, message: "closed" };
    }
    default:
      // e.g. payment.scanned: nothing to record.
      return { status: 200, message: "ignored" };
  }
}
