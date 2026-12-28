import "server-only";
import { asc, eq } from "drizzle-orm";
import { isBundleUsable, listActiveBundles, remainingBundleThemes } from "@/lib/bundles";
import { db } from "@/lib/db";
import { themeAccess } from "@/lib/db/queries";
import { themes } from "@/lib/db/schema";
import { isThemeUsable } from "@/lib/theme-access";
import type { BundleForSale, ThemeForSale } from "../types";

/** Available Themes with whether this Creator already has each (free ones, owned ones, and all of them for a Tester). */
export async function listThemesForSale(userId: string): Promise<ThemeForSale[]> {
  const [rows, access] = await Promise.all([
    db.select().from(themes).where(eq(themes.isActive, true)).orderBy(asc(themes.sortOrder), asc(themes.name)),
    themeAccess(userId),
  ]);
  return rows.map((t) => ({ id: t.id, name: t.name, priceCents: t.priceCents, regularPriceCents: t.regularPriceCents, usable: isThemeUsable(t, access) }));
}

/** Active Bundles right now with whether this Creator already owns every Theme in each. */
export async function listBundlesForSale(userId: string, now = new Date()): Promise<BundleForSale[]> {
  const access = await themeAccess(userId);
  return listActiveBundles(now).map((bundle) => ({
    id: bundle.id,
    name: bundle.name,
    priceCents: bundle.priceCents,
    themeIds: bundle.themeIds,
    usable: isBundleUsable(bundle, access),
    remainingThemeIds: remainingBundleThemes(bundle, access.owned),
    seasonal: bundle.window !== null,
  }));
}
