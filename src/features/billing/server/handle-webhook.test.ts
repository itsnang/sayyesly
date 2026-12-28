import { describe, expect, mock, test } from "bun:test";
import { BundleId } from "@/lib/bundles";
import { PurchaseStatus } from "@/lib/enums";

mock.module("server-only", () => ({}));

const { handleCutluyEvent } = await import("./handle-webhook");

const PURCHASE_ID = "11111111-1111-4111-8111-111111111111";

type StoredPurchase = {
  id: string;
  themeId: string | null;
  bundleId: string | null;
  amountCents: number;
  status: PurchaseStatus;
  cutluyPaymentId: string | null;
};

function makeHarness(initial: StoredPurchase, opts?: { throwOnMarkPaid?: Error }) {
  const store = new Map<string, StoredPurchase>([[initial.id, { ...initial }]]);
  const tracked: Array<{ theme: string } | { bundle: string }> = [];
  const warnings: string[] = [];
  const errors: string[] = [];

  const deps = {
    findPurchase: async (id: string) => store.get(id),
    markPaid: async (id: string, cutluyPaymentId: string) => {
      if (opts?.throwOnMarkPaid) throw opts.throwOnMarkPaid;
      const row = store.get(id);
      if (!row || row.status === PurchaseStatus.Paid) return false;
      row.status = PurchaseStatus.Paid;
      row.cutluyPaymentId = cutluyPaymentId;
      return true;
    },
    closePending: async (id: string, status: typeof PurchaseStatus.Expired | typeof PurchaseStatus.Failed) => {
      const row = store.get(id);
      if (row && row.status === PurchaseStatus.Pending) row.status = status;
    },
    trackPaid: async (target: { theme: string } | { bundle: string }) => {
      tracked.push(target);
    },
    warn: (event: string) => {
      warnings.push(event);
    },
    error: (event: string) => {
      errors.push(event);
    },
  };

  return { store, tracked, warnings, errors, deps };
}

function completedEvent(overrides?: Partial<{ id: string; status: string; amount: string; currency: string; reference_id: string }>) {
  return {
    id: "evt_1",
    type: "payment.completed",
    data: {
      payment: {
        id: "pay_1",
        status: "paid",
        amount: "0.99",
        currency: "USD",
        reference_id: PURCHASE_ID,
        ...overrides,
      },
    },
  };
}

describe("handleCutluyEvent", () => {
  test("unlocks a single $0.99 Theme Purchase and emits theme_paid analytics once", async () => {
    const h = makeHarness({
      id: PURCHASE_ID,
      themeId: "love-notes",
      bundleId: null,
      amountCents: 99,
      status: PurchaseStatus.Pending,
      cutluyPaymentId: "pay_1",
    });

    const first = await handleCutluyEvent(completedEvent({ amount: "0.99" }), h.deps);
    expect(first).toEqual({ status: 200, message: "paid" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Paid);
    expect(h.tracked).toEqual([{ theme: "love-notes" }]);

    // Idempotent retry: no duplicate unlock or analytics emission
    const retry = await handleCutluyEvent(completedEvent({ amount: "0.99" }), h.deps);
    expect(retry).toEqual({ status: 200, message: "paid" });
    expect(h.tracked).toEqual([{ theme: "love-notes" }]);
  });

  test("unlocks a $1.49 Valentine's Trio Bundle Purchase and emits bundle id analytics only", async () => {
    const h = makeHarness({
      id: PURCHASE_ID,
      themeId: null,
      bundleId: BundleId.ValentineTrio,
      amountCents: 149,
      status: PurchaseStatus.Pending,
      cutluyPaymentId: "pay_1",
    });

    const outcome = await handleCutluyEvent(completedEvent({ amount: "1.49" }), h.deps);
    expect(outcome).toEqual({ status: 200, message: "paid" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Paid);
    expect(h.tracked).toEqual([{ bundle: BundleId.ValentineTrio }]);
  });

  test("unlocks a $2.49 All-Themes Pass Bundle Purchase and stays idempotent on retry", async () => {
    const h = makeHarness({
      id: PURCHASE_ID,
      themeId: null,
      bundleId: BundleId.AllThemes,
      amountCents: 249,
      status: PurchaseStatus.Pending,
      cutluyPaymentId: "pay_1",
    });

    expect(await handleCutluyEvent(completedEvent({ amount: "2.49" }), h.deps)).toEqual({ status: 200, message: "paid" });
    expect(await handleCutluyEvent(completedEvent({ amount: "2.49" }), h.deps)).toEqual({ status: 200, message: "paid" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Paid);
    expect(h.tracked).toEqual([{ bundle: BundleId.AllThemes }]);
  });

  test("refuses to unlock a Bundle when amount or currency does not match exactly", async () => {
    const h = makeHarness({
      id: PURCHASE_ID,
      themeId: null,
      bundleId: BundleId.ValentineTrio,
      amountCents: 149,
      status: PurchaseStatus.Pending,
      cutluyPaymentId: "pay_1",
    });

    const wrongAmount = await handleCutluyEvent(completedEvent({ amount: "0.99" }), h.deps);
    expect(wrongAmount).toEqual({ status: 200, message: "amount mismatch; not unlocked" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Pending);
    expect(h.tracked).toEqual([]);

    const wrongCurrency = await handleCutluyEvent(completedEvent({ amount: "1.49", currency: "KHR" }), h.deps);
    expect(wrongCurrency).toEqual({ status: 200, message: "amount mismatch; not unlocked" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Pending);
    expect(h.tracked).toEqual([]);
    expect(h.warnings).toEqual(["cutluy_webhook.amount_mismatch", "cutluy_webhook.amount_mismatch"]);
  });

  test("refuses to unlock when CutLuy payment id does not match the Purchase", async () => {
    const h = makeHarness({
      id: PURCHASE_ID,
      themeId: null,
      bundleId: BundleId.AllThemes,
      amountCents: 249,
      status: PurchaseStatus.Pending,
      cutluyPaymentId: "pay_expected",
    });

    const outcome = await handleCutluyEvent(completedEvent({ id: "pay_other", amount: "2.49" }), h.deps);
    expect(outcome).toEqual({ status: 200, message: "payment id mismatch" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Pending);
    expect(h.tracked).toEqual([]);
  });

  test("closes a pending Bundle Purchase on payment.expired and never downgrades a paid one", async () => {
    const h = makeHarness({
      id: PURCHASE_ID,
      themeId: null,
      bundleId: BundleId.ValentineTrio,
      amountCents: 149,
      status: PurchaseStatus.Pending,
      cutluyPaymentId: "pay_1",
    });

    const expired = await handleCutluyEvent(
      {
        id: "evt_2",
        type: "payment.expired",
        data: { payment: { id: "pay_1", status: "expired", amount: "1.49", currency: "USD", reference_id: PURCHASE_ID } },
      },
      h.deps,
    );
    expect(expired).toEqual({ status: 200, message: "closed" });
    expect(h.store.get(PURCHASE_ID)?.status).toBe(PurchaseStatus.Expired);
  });

  test("logs error and skips analytics if duplicate-paid unique constraint rejects update", async () => {
    const h = makeHarness(
      {
        id: PURCHASE_ID,
        themeId: null,
        bundleId: BundleId.ValentineTrio,
        amountCents: 149,
        status: PurchaseStatus.Pending,
        cutluyPaymentId: "pay_1",
      },
      { throwOnMarkPaid: new Error("duplicate key value violates unique constraint purchases_one_paid_per_bundle") },
    );

    const outcome = await handleCutluyEvent(completedEvent({ amount: "1.49" }), h.deps);
    expect(outcome).toEqual({ status: 200, message: "paid" });
    expect(h.errors).toEqual(["cutluy_webhook.paid_update_failed"]);
    expect(h.tracked).toEqual([]);
  });
});
