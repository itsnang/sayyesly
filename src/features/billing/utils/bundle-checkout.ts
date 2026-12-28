import { BundleId, getBundle, isBundleActive, isBundleUsable, type BundleDefinition } from "@/lib/bundles";
import type { ThemeAccess } from "@/lib/theme-access";

export type BundleCheckoutDecision =
  | { kind: "error"; error: string }
  | { kind: "owned" }
  | { kind: "ready"; bundle: BundleDefinition };

/**
 * Pure server-side eligibility check for starting a Bundle checkout.
 * Enforces seasonal windows (e.g. Valentine's Trio Feb 1–14 ICT) and
 * short-circuits when the Creator already owns every Theme in the Bundle
 * or is a Tester.
 */
export function evaluateBundleCheckout(bundleId: string, access: ThemeAccess, now = new Date()): BundleCheckoutDecision {
  const bundle = getBundle(bundleId);
  if (!bundle) return { kind: "error", error: "Unknown bundle." };

  if (!isBundleActive(bundle, now)) {
    if (bundle.id === BundleId.ValentineTrio) {
      return {
        kind: "error",
        error: "Valentine's Trio is only available Feb 1–14 (Cambodia time). You can still unlock $0.99 single themes or the $2.49 All-Themes Pass.",
      };
    }
    return { kind: "error", error: "That bundle isn't available right now." };
  }

  if (isBundleUsable(bundle, access)) return { kind: "owned" };
  return { kind: "ready", bundle };
}
