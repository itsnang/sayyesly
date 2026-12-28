import { describe, expect, test } from "bun:test";
import { BundleId } from "@/lib/bundles";
import { PurchaseStatus } from "@/lib/enums";
import { evaluateBundleCheckout } from "./bundle-checkout";
import { isPurchaseSettled, PurchasePhase, waitingPhase } from "./purchase-phase";

describe("isPurchaseSettled (stop polling)", () => {
  test("stops once the webhook has decided or the payment expired", () => {
    expect(isPurchaseSettled("paid")).toBe(true);
    expect(isPurchaseSettled("failed")).toBe(true);
    expect(isPurchaseSettled("expired")).toBe(true);
  });

  test("keeps polling while pending or before the first answer", () => {
    expect(isPurchaseSettled("pending")).toBe(false);
    expect(isPurchaseSettled(undefined)).toBe(false);
  });
});

describe("waitingPhase", () => {
  test("follows the status our database reports", () => {
    expect(waitingPhase("pending", false)).toBe("waiting");
    expect(waitingPhase("paid", false)).toBe("paid");
    expect(waitingPhase("failed", false)).toBe("failed");
    expect(waitingPhase("expired", false)).toBe("lapsed");
  });

  test("a QR past its expiry is lapsed even before the webhook says so", () => {
    expect(waitingPhase("pending", true)).toBe("lapsed");
    expect(waitingPhase(undefined, true)).toBe("lapsed");
  });

  test("paid wins over an expired countdown (they paid in the last second)", () => {
    expect(waitingPhase("paid", true)).toBe("paid");
  });
});

describe("bundle checkout phase flow", () => {
  const inValentineWindow = new Date("2026-02-10T05:00:00Z"); // Feb 10 12:00 ICT
  const afterValentineWindow = new Date("2026-02-15T05:00:00Z"); // Feb 15 12:00 ICT
  const newCreator = { owned: new Set<string>(), tester: false };

  test("active Valentine's Trio moves from ready ($1.49) through waiting to settled paid", () => {
    const start = evaluateBundleCheckout(BundleId.ValentineTrio, newCreator, inValentineWindow);
    expect(start.kind).toBe("ready");
    if (start.kind === "ready") {
      expect(start.bundle.priceCents).toBe(149);
    }

    expect(waitingPhase(PurchaseStatus.Pending, false)).toBe(PurchasePhase.Waiting);
    expect(isPurchaseSettled(PurchaseStatus.Pending)).toBe(false);

    expect(waitingPhase(PurchaseStatus.Paid, false)).toBe(PurchasePhase.Paid);
    expect(isPurchaseSettled(PurchaseStatus.Paid)).toBe(true);
  });

  test("All-Themes Pass ($2.49) stays purchasable year-round and handles expiry/failure transitions", () => {
    const start = evaluateBundleCheckout(BundleId.AllThemes, newCreator, afterValentineWindow);
    expect(start.kind).toBe("ready");
    if (start.kind === "ready") {
      expect(start.bundle.priceCents).toBe(249);
    }

    expect(waitingPhase(PurchaseStatus.Pending, true)).toBe(PurchasePhase.Lapsed);
    expect(waitingPhase(PurchaseStatus.Failed, false)).toBe(PurchasePhase.Failed);
    expect(isPurchaseSettled(PurchaseStatus.Failed)).toBe(true);
    expect(waitingPhase(PurchaseStatus.Paid, true)).toBe(PurchasePhase.Paid);
  });

  test("expired seasonal Bundle stops with an error before entering checkout polling", () => {
    const start = evaluateBundleCheckout(BundleId.ValentineTrio, newCreator, afterValentineWindow);
    expect(start.kind).toBe("error");
    if (start.kind === "error") {
      expect(start.error).toContain("$0.99");
      expect(start.error).toContain("$2.49");
    }
  });

  test("already-owned Bundle short-circuits directly to owned without creating a KHQR poll", () => {
    const ownsTrio = { owned: new Set(["love-notes", "valentine-kitten", "binder"]), tester: false };
    expect(evaluateBundleCheckout(BundleId.ValentineTrio, ownsTrio, inValentineWindow)).toEqual({ kind: "owned" });
    expect(evaluateBundleCheckout(BundleId.AllThemes, { owned: new Set(), tester: true }, afterValentineWindow)).toEqual({
      kind: "owned",
    });
  });
});
