"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonClass, Note } from "@/components/shared/ui";
import { track } from "@/lib/analytics/track";
import type { BundleId } from "@/lib/bundles";
import { formatUsd } from "@/lib/format";
import { PurchaseTargetKind, useThemePurchase, type PurchaseTarget } from "../hooks/use-theme-purchase";
import { PurchasePhase } from "../utils/purchase-phase";

const SUPPORT_TELEGRAM_URL = "https://t.me/itsamnang";
const SUPPORT_HANDLE = "@itsamnang";

export type CheckoutThemeItem = { id: string; name: string; priceCents: number };
export type CheckoutBundleItem = {
  id: BundleId;
  name: string;
  priceCents: number;
  themeNames?: readonly string[];
};

type BuyThemeDialogProps = (
  | { theme: CheckoutThemeItem; bundle?: undefined }
  | { bundle: CheckoutBundleItem; theme?: undefined }
) & {
  onClose: () => void;
  /** Called once the Purchase is paid (or the item turned out to be owned already) */
  onPaid?: () => void;
};

function approxKhrLabel(cents: number): string {
  if (cents === 99) return "~4,000 KHR";
  if (cents === 149) return "~6,000 KHR";
  if (cents === 249) return "~10,000 KHR";
  const rounded = Math.round(((cents / 100) * 4000) / 100) * 100;
  return `~${rounded.toLocaleString("en-US")} KHR`;
}

function ShieldCheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 1.5l5 2v4c0 3.3-2.1 5.8-5 7-2.9-1.2-5-3.7-5-7v-4l5-2z" />
      <path d="M5.7 8.2l1.6 1.6 3.2-3.4" />
    </svg>
  );
}

/**
 * Buying a Paid theme or a Bundle: shows the verified Bakong KHQR trust strip,
 * above-the-fold mobile payment CTA, scannable KHQR code, and the No-Risk Date
 * Guarantee. The browser only ever asks our server for the status.
 */
export function BuyThemeDialog({ theme, bundle, onClose, onPaid }: BuyThemeDialogProps) {
  const target: PurchaseTarget = bundle
    ? { kind: PurchaseTargetKind.Bundle, id: bundle.id }
    : { kind: PurchaseTargetKind.Theme, id: theme.id };
  const itemName = bundle ? bundle.name : theme.name;
  const itemPriceCents = bundle ? bundle.priceCents : theme.priceCents;

  const { phase: shown, ticket, countdown, error, retry } = useThemePurchase(target, onPaid);
  const displayAmountCents = ticket?.amountCents ?? itemPriceCents;
  const approxKhr = approxKhrLabel(displayAmountCents);

  // Once per opening of the checkout.
  useEffect(() => track("checkout_opened", { theme: target.id }), [target.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        className="max-h-[94dvh] w-full overflow-y-auto rounded-t-[16px] bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_24px_60px_-20px_rgba(35,27,23,0.38)] sm:max-w-[404px] sm:rounded-[10px] sm:border-[1.5px] sm:border-ink sm:pb-0"
      >
        <div aria-hidden className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink/15 sm:hidden" />

        {/* Header */}
        <div className="border-b border-ink/10 px-5 pt-3.5 pb-3.5 sm:pt-4">
          <p className="text-[12px] text-muted">Pay once to unlock</p>
          <div className="mt-1.5 flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <h2 id="checkout-title" className="truncate text-[17px] font-semibold text-ink">
                {itemName}
              </h2>
              {bundle?.themeNames && bundle.themeNames.length > 0 && (
                <p className="mt-0.5 truncate text-[12px] text-muted">{bundle.themeNames.join(" · ")}</p>
              )}
            </div>
            <div className="shrink-0 text-right">
              <p className="font-mono text-[17px] leading-none font-bold text-ink">{formatUsd(displayAmountCents)}</p>
              <p className="mt-1 text-[11px] leading-none text-muted">{approxKhr}</p>
            </div>
          </div>

          {/* Verified Bakong / KHQR Merchant Trust Strip */}
          <div className="mt-3 flex items-start gap-2 rounded-[6px] border border-emerald-800/25 bg-emerald-50/75 px-3 py-2 text-left text-emerald-950">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-emerald-800" />
            <div className="min-w-0 leading-snug">
              <p className="text-[12px] font-semibold">sayyesly · Verified Bakong KHQR</p>
              <p className="mt-0.5 text-[11.5px] text-emerald-900/85">
                {formatUsd(displayAmountCents)} ({approxKhr}) · One-time · No subscription
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 pt-4 pb-5 text-center">
          {shown === PurchasePhase.Starting && (
            <div className="grid place-items-center py-10" aria-live="polite">
              <span className="size-6 animate-spin rounded-full border-2 border-ink/15 border-t-ink" aria-hidden />
              <p className="mt-3.5 text-[13.5px] text-muted">Making your KHQR code…</p>
            </div>
          )}

          {shown === PurchasePhase.Waiting && ticket && (
            <div className="flex flex-col">
              {/* 1-tap mobile payment CTA promoted ABOVE the fold on mobile, tucked cleanly below QR on desktop */}
              {ticket.checkoutUrl && (
                <div className="order-1 mb-3.5 sm:order-3 sm:mt-4 sm:mb-0">
                  <a
                    href={ticket.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass("primary", "md", "w-full sm:hidden")}
                  >
                    Pay with ABA / ACLEDA / Wing ↗
                  </a>
                  <a
                    href={ticket.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass("secondary", "md", "hidden w-full sm:inline-flex")}
                  >
                    Pay with ABA / ACLEDA / Wing ↗
                  </a>
                </div>
              )}

              <div className="order-2">
                <p className="text-[12.5px] leading-snug text-muted">Scan with any KHQR banking app (ABA, ACLEDA, Wing…)</p>
                {/* CutLuy's own branded card (merchant + amount read from the payload); never shown once the payment is over.
                    It's an SVG from an external host, so it's unoptimized rather than added to remotePatterns (Next's own
                    guidance: don't run untrusted external SVGs through the image optimiser). */}
                <div className="mx-auto mt-3 max-w-[210px] overflow-hidden rounded-[8px] border border-ink/12 bg-white sm:max-w-[236px]">
                  <Image
                    src={ticket.qrImageUrl}
                    alt={`KHQR code. Scan to pay ${formatUsd(ticket.amountCents)}`}
                    width={360}
                    height={360}
                    unoptimized
                    className="block h-auto w-full"
                  />
                </div>
                <p className="mt-3 flex items-center justify-center gap-2 text-[12px] text-muted" aria-live="polite">
                  <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-rose" />
                  Waiting for payment · <span className="font-mono">{countdown}</span>
                </p>
              </div>
            </div>
          )}

          {shown === PurchasePhase.Paid && (
            <div className="py-4">
              <span className="mx-auto grid size-11 place-items-center rounded-full bg-emerald-50 text-emerald-800">
                <svg viewBox="0 0 16 16" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              </span>
              <p className="mt-3 text-[15px] font-semibold text-ink">Unlocked!</p>
              <p className="mt-1 text-[13.5px] text-muted">{itemName} is yours. Use it on any invite.</p>
              <Button className="mt-5 w-full" onClick={onClose}>
                Done
              </Button>
            </div>
          )}

          {(shown === PurchasePhase.Lapsed || shown === PurchasePhase.Failed || shown === PurchasePhase.Error) && (
            <div className="py-2">
              <Note tone={shown === PurchasePhase.Error ? "error" : "info"} className="text-left">
                {shown === PurchasePhase.Error
                  ? error
                  : shown === PurchasePhase.Failed
                    ? "That payment didn't go through. No money was taken."
                    : "This QR code expired. No money was taken."}
              </Note>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={onClose}>
                  Close
                </Button>
                <Button className="flex-1" onClick={retry}>
                  Try again
                </Button>
              </div>
            </div>
          )}

          {/* Compact No-Risk Date Guarantee strip */}
          {shown !== PurchasePhase.Paid && (
            <div className="mt-4 rounded-[8px] border border-ink/12 bg-surface/85 px-3.5 py-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                  <ShieldCheckIcon className="size-3.5 shrink-0 text-rose-deep" />
                  No-Risk Date Guarantee
                </p>
                <Link href="/refunds" target="_blank" className="text-[11px] text-muted underline underline-offset-2 hover:text-ink">
                  Policy ↗
                </Link>
              </div>
              <ul className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-muted">
                <li>· 24h unopened: free Theme swap or 100% KHQR refund.</li>
                <li>· 7-day broken-magic refund if unlock, song, or Telegram ping glitches.</li>
              </ul>
              <p className="mt-2 border-t border-ink/10 pt-1.5 text-[11.5px] text-muted">
                Direct Telegram support:{" "}
                <a
                  href={SUPPORT_TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-medium text-ink underline underline-offset-2 hover:text-rose-deep"
                >
                  {SUPPORT_HANDLE}
                </a>
              </p>
            </div>
          )}

          {shown === PurchasePhase.Waiting && (
            <Button variant="ghost" size="sm" className="mt-2.5" onClick={onClose}>
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
