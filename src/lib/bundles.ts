import type { EnumValue } from "./enums";
import type { ThemeAccess } from "./theme-access";
import { utcToZonedParts } from "./time";

/** Fixed identifiers for multi-theme Bundles. */
export const BundleId = {
  ValentineTrio: "valentine-trio",
  AllThemes: "all-themes",
} as const;
export type BundleId = EnumValue<typeof BundleId>;

export type SeasonalWindow = {
  /** 1-indexed month (1-12) and day (1-31), inclusive, in `timeZone`. */
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  timeZone: string;
};

export type BundleDefinition = {
  id: BundleId;
  name: string;
  priceCents: number;
  themeIds: readonly string[];
  /** Present when this Bundle is seasonal; null when offered year-round. */
  window: SeasonalWindow | null;
};

/**
 * Curated multi-theme Bundles sold for a single KHQR payment.
 * Buying a Bundle grants permanent ownership of every Theme in `themeIds`.
 */
export const BUNDLES: readonly BundleDefinition[] = [
  {
    id: BundleId.ValentineTrio,
    name: "Valentine's Trio",
    priceCents: 149,
    themeIds: ["love-notes", "valentine-kitten", "binder"],
    window: {
      startMonth: 2,
      startDay: 1,
      endMonth: 2,
      endDay: 14,
      timeZone: "Asia/Phnom_Penh",
    },
  },
  {
    id: BundleId.AllThemes,
    name: "All-Themes Pass",
    priceCents: 249,
    themeIds: ["love-notes", "valentine-kitten", "sweet-file", "envelope", "binder"],
    window: null,
  },
];

const BUNDLES_BY_ID: ReadonlyMap<string, BundleDefinition> = new Map(BUNDLES.map((b) => [b.id, b]));

export function isBundleId(id: string): id is BundleId {
  return BUNDLES_BY_ID.has(id);
}

export function getBundle(id: string): BundleDefinition | null {
  return BUNDLES_BY_ID.get(id) ?? null;
}

/** Theme IDs unlocked by a Bundle, or empty if the ID is not a known Bundle. */
export function bundleThemeIds(id: string): readonly string[] {
  return BUNDLES_BY_ID.get(id)?.themeIds ?? [];
}

/**
 * Whether this Bundle is currently on offer at `now`. Seasonal Bundles are
 * evaluated against their wall-clock month/day in their configured time zone.
 */
export function isBundleActive(bundle: BundleDefinition, now = new Date()): boolean {
  if (!bundle.window) return true;
  const { date } = utcToZonedParts(now, bundle.window.timeZone);
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!parts) return false;
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const current = month * 100 + day;
  const start = bundle.window.startMonth * 100 + bundle.window.startDay;
  const end = bundle.window.endMonth * 100 + bundle.window.endDay;
  return start <= end ? current >= start && current <= end : current >= start || current <= end;
}

/** Bundles currently on offer at `now`, in display order. */
export function listActiveBundles(now = new Date()): BundleDefinition[] {
  return BUNDLES.filter((bundle) => isBundleActive(bundle, now));
}

export type PaidPurchaseTarget = {
  themeId: string | null;
  bundleId: string | null;
};

/**
 * Expands a Creator's paid Purchase rows (direct Themes and Bundles) into the
 * full set of Theme IDs they permanently own.
 */
export function expandOwnedThemes(rows: readonly PaidPurchaseTarget[]): Set<string> {
  const owned = new Set<string>();
  for (const row of rows) {
    if (row.themeId) owned.add(row.themeId);
    if (row.bundleId) {
      for (const themeId of bundleThemeIds(row.bundleId)) {
        owned.add(themeId);
      }
    }
  }
  return owned;
}

/** Whether the Creator already permanently owns every Theme included in `bundle`. */
export function isBundleFullyOwned(bundle: BundleDefinition, owned: ReadonlySet<string>): boolean {
  return bundle.themeIds.length > 0 && bundle.themeIds.every((id) => owned.has(id));
}

/**
 * Whether there is nothing left to buy for this Bundle: the Creator already
 * owns every included Theme or is a Tester.
 */
export function isBundleUsable(bundle: BundleDefinition, access: ThemeAccess): boolean {
  return access.tester || isBundleFullyOwned(bundle, access.owned);
}

/** Theme IDs in `bundle` that the Creator does not yet own. */
export function remainingBundleThemes(bundle: BundleDefinition, owned: ReadonlySet<string>): string[] {
  return bundle.themeIds.filter((id) => !owned.has(id));
}
