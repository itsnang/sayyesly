import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { themes } from "@/lib/db/schema";
import type { ThemePrice } from "@/lib/format";
import { currentThemeId, formerThemeIds } from "@/lib/theme-ids";

/**
 * The Theme IDs recognized by landing views. `"christmas-cat"` stays in the
 * type union for backwards compatibility with callers that check it optionally,
 * while only Published storefront Themes are queried below.
 */
export const LANDING_THEME_IDS = [
  "love-notes",
  "valentine-kitten",
  "sweet-file",
  "christmas-cat",
  "kitten-soft",
  "envelope",
  "binder",
] as const;
export type LandingThemeId = (typeof LANDING_THEME_IDS)[number];
export type LandingThemePrices = Partial<Record<LandingThemeId, ThemePrice>>;

const STOREFRONT_THEME_IDS = ["love-notes", "valentine-kitten", "sweet-file", "kitten-soft", "envelope", "binder"] as const;

/**
 * Current honest price of each Published storefront Theme, in cents (0 is free).
 * Single Paid themes stay at an honest everyday price with no fake crossed-out
 * regular price. A Hidden Theme is simply absent so the page never advertises
 * something nobody can buy.
 */
export async function landingThemePrices(): Promise<LandingThemePrices> {
  const ids = STOREFRONT_THEME_IDS.flatMap((id) => [id, ...formerThemeIds(id)]);
  const rows = await db
    .select({ id: themes.id, priceCents: themes.priceCents, regularPriceCents: themes.regularPriceCents })
    .from(themes)
    .where(and(eq(themes.isActive, true), inArray(themes.id, ids)));
  return Object.fromEntries(
    rows.map(({ id, priceCents }) => [
      currentThemeId(id),
      { priceCents, regularPriceCents: null },
    ]),
  );
}
