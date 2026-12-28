import type { BundleId } from "@/lib/bundles";
import type { PurchaseStatus } from "@/lib/enums";

export type CheckoutResult = {
  error?: string;
  /** Already usable (free, owned, or the Creator is a Tester): nothing to pay */
  owned?: boolean;
  purchaseId?: string;
  qrImageUrl?: string;
  checkoutUrl?: string | null;
  expiresAt?: string;
  amountCents?: number;
};

export type PurchaseStatusResult = { error?: string; status?: PurchaseStatus };

export type ThemeForSale = {
  id: string;
  name: string;
  priceCents: number;
  /** What it normally costs while it's on sale, shown crossed out; null otherwise */
  regularPriceCents: number | null;
  /** The Creator can already use it (free, owned, or they're a Tester), so it isn't for sale to them */
  usable: boolean;
};

export type BundleForSale = {
  id: BundleId;
  name: string;
  priceCents: number;
  themeIds: readonly string[];
  /** True when the Creator already owns every Theme in this Bundle (or is a Tester). */
  usable: boolean;
  /** Theme IDs in this Bundle the Creator does not yet own. */
  remainingThemeIds: string[];
  /** True when this Bundle has a seasonal window (e.g. Valentine's Trio, Feb 1–14 ICT). */
  seasonal: boolean;
};
