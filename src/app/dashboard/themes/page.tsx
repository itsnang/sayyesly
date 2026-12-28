import { ThemeShop, type BundleForShop } from "@/features/billing/components/theme-shop";
import { listBundlesForSale, listThemesForSale } from "@/features/billing/server/data";
import { getTheme } from "@/features/invites/themes";
import { requireUser } from "@/lib/auth/session";

export default async function ThemesPage() {
  const user = await requireUser("/dashboard/themes");
  const [rawThemes, rawBundles] = await Promise.all([listThemesForSale(user.id), listBundlesForSale(user.id)]);

  // Only sell Themes this build can actually render.
  const themes = rawThemes.flatMap((t) => {
    const def = getTheme(t.id);
    return def ? [{ ...t, thumbnail: def.thumbnail }] : [];
  });
  const themeById = new Map(themes.map((t) => [t.id, t]));

  const bundles: BundleForShop[] = rawBundles.map((bundle) => ({
    ...bundle,
    includedThemes: bundle.themeIds.flatMap((id) => {
      const shopTheme = themeById.get(id);
      if (shopTheme) return [{ id: shopTheme.id, name: shopTheme.name, thumbnail: shopTheme.thumbnail }];
      const def = getTheme(id);
      return def ? [{ id: def.id, name: def.id, thumbnail: def.thumbnail }] : [];
    }),
  }));

  return <ThemeShop themes={themes} bundles={bundles} />;
}
