import { describe, expect, test } from "bun:test";
import { BundleId } from "@/lib/bundles";
import type { ThemeAccess } from "@/lib/theme-access";
import { evaluateBundleCheckout } from "./bundle-checkout";

const creator: ThemeAccess = { owned: new Set(), tester: false };
const owns = (...ids: string[]): ThemeAccess => ({ owned: new Set(ids), tester: false });
const tester: ThemeAccess = { owned: new Set(), tester: true };

const IN_WINDOW = new Date("2026-02-10T05:00:00.000Z"); // Feb 10 12:00 ICT
const OUT_OF_WINDOW = new Date("2026-02-14T17:00:00.000Z"); // Feb 15 00:00 ICT

describe("evaluateBundleCheckout", () => {
  test("rejects unknown bundle ids", () => {
    const decision = evaluateBundleCheckout("mystery-bundle", creator, IN_WINDOW);
    expect(decision).toEqual({ kind: "error", error: "Unknown bundle." });
  });

  test("rejects valentine-trio outside Feb 1–14 ICT and points to $0.99 singles or $2.49 All-Themes Pass", () => {
    const decision = evaluateBundleCheckout(BundleId.ValentineTrio, creator, OUT_OF_WINDOW);
    expect(decision.kind).toBe("error");
    if (decision.kind === "error") {
      expect(decision.error).toContain("$0.99");
      expect(decision.error).toContain("$2.49");
    }
  });

  test("allows valentine-trio inside Feb 1–14 ICT with server-derived $1.49 price", () => {
    const decision = evaluateBundleCheckout(BundleId.ValentineTrio, creator, IN_WINDOW);
    expect(decision.kind).toBe("ready");
    if (decision.kind === "ready") {
      expect(decision.bundle.id).toBe(BundleId.ValentineTrio);
      expect(decision.bundle.priceCents).toBe(149);
    }
  });

  test("allows all-themes year-round with server-derived $2.49 price", () => {
    const decision = evaluateBundleCheckout(BundleId.AllThemes, creator, OUT_OF_WINDOW);
    expect(decision.kind).toBe("ready");
    if (decision.kind === "ready") {
      expect(decision.bundle.id).toBe(BundleId.AllThemes);
      expect(decision.bundle.priceCents).toBe(249);
    }
  });

  test("short-circuits as owned when the Creator already owns every Theme in the Bundle", () => {
    const trioOwned = owns("love-notes", "valentine-kitten", "binder");
    expect(evaluateBundleCheckout(BundleId.ValentineTrio, trioOwned, IN_WINDOW)).toEqual({ kind: "owned" });
    // Still missing sweet-file and envelope, so All-Themes Pass is NOT fully owned yet
    expect(evaluateBundleCheckout(BundleId.AllThemes, trioOwned, IN_WINDOW).kind).toBe("ready");

    // Missing sweet-file, so All-Themes Pass is still purchasable
    const fourOwned = owns("love-notes", "valentine-kitten", "envelope", "binder");
    expect(evaluateBundleCheckout(BundleId.AllThemes, fourOwned, OUT_OF_WINDOW).kind).toBe("ready");

    const allOwned = owns("love-notes", "valentine-kitten", "sweet-file", "envelope", "binder");
    expect(evaluateBundleCheckout(BundleId.AllThemes, allOwned, OUT_OF_WINDOW)).toEqual({ kind: "owned" });
  });

  test("short-circuits as owned for a Tester", () => {
    expect(evaluateBundleCheckout(BundleId.ValentineTrio, tester, IN_WINDOW)).toEqual({ kind: "owned" });
    expect(evaluateBundleCheckout(BundleId.AllThemes, tester, OUT_OF_WINDOW)).toEqual({ kind: "owned" });
  });
});
