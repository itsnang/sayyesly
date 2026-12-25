import { PageHeading } from "@/components/shared/ui";
import { ThemeShop } from "@/features/billing/components/theme-shop";
import { listThemesForSale } from "@/features/billing/server/data";
import { getTheme } from "@/features/invites/themes";
import { requireUser } from "@/lib/auth/session";
import { formatUsd, isOnSale, percentOff } from "@/lib/format";

export default async function ThemesPage() {
  const user = await requireUser("/dashboard/themes");
  // Only sell Themes this build can actually render.
  const themes = (await listThemesForSale(user.id)).flatMap((t) => {
    const def = getTheme(t.id);
    return def ? [{ ...t, thumbnail: def.thumbnail }] : [];
  });
  const salePaid = themes.find((t) => t.priceCents > 0 && isOnSale(t));
  const description = salePaid
    ? `Kitten Soft is free for every invite. Paid themes are ${percentOff(salePaid)}% off (${formatUsd(salePaid.priceCents)}) — scan a KHQR code once and keep them for every invite after that.`
    : "Kitten Soft is free for every invite. Pay once by scanning a KHQR code for any paid theme and keep it for every invite after that.";
  return (
    <>
      <PageHeading eyebrow="The look they open" title="Themes" description={description} />
      <ThemeShop themes={themes} />
    </>
  );
}
