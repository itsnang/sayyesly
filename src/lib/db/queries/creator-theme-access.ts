import "server-only";
import { and, eq } from "drizzle-orm";
import { expandOwnedThemes, type PaidPurchaseTarget } from "@/lib/bundles";
import { PurchaseStatus } from "@/lib/enums";
import type { ThemeAccess } from "@/lib/theme-access";
import { db } from "../client";
import { purchases, users } from "../schema";

// Shared by the invites slice (who may use a Theme) and the billing slice
// (what to sell), which can't import each other. Ownership = a paid Purchase
// of the Theme directly or of a Bundle that includes it; a Tester can also
// use every Theme on offer (see lib/theme-access).

export function buildThemeAccess(rows: readonly PaidPurchaseTarget[], testerSince: Date | null | undefined): ThemeAccess {
  return { owned: expandOwnedThemes(rows), tester: !!testerSince };
}

/** The Themes this Creator owns (directly or through a Bundle), and whether they're a Tester. */
export async function themeAccess(userId: string): Promise<ThemeAccess> {
  const [rows, user] = await Promise.all([
    db
      .select({ themeId: purchases.themeId, bundleId: purchases.bundleId })
      .from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.status, PurchaseStatus.Paid))),
    db.query.users.findFirst({ where: eq(users.id, userId), columns: { testerSince: true } }),
  ]);
  return buildThemeAccess(rows, user?.testerSince);
}
