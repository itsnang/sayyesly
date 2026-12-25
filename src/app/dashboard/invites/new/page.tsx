import { InviteStudio } from "../_components/invite-studio";
import { getThemeChoices } from "@/features/invites/server/theme-choices";
import { DEFAULT_THEME_ID } from "@/features/invites/themes";
import { blankInviteForm } from "@/features/invites/utils/invite-content";
import { requireUser } from "@/lib/auth/session";
import { isUploadConfigured } from "@/lib/storage/r2";
import { currentThemeId } from "@/lib/theme-ids";

export default async function NewInvitePage({ searchParams }: PageProps<"/dashboard/invites/new">) {
  const query = await searchParams;
  const rawTheme = typeof query.theme === "string" ? query.theme.trim() : "";
  const requestedTheme = rawTheme ? currentThemeId(rawTheme) : null;
  const next = requestedTheme ? `/dashboard/invites/new?theme=${encodeURIComponent(requestedTheme)}` : "/dashboard/invites/new";

  const user = await requireUser(next);
  const themes = await getThemeChoices(user.id);
  const initialThemeId = requestedTheme && themes.some((t) => t.id === requestedTheme) ? requestedTheme : DEFAULT_THEME_ID;
  const defaults = blankInviteForm(initialThemeId);

  return <InviteStudio inviteId={null} defaults={defaults} answered={false} themes={themes} uploadsEnabled={isUploadConfigured()} />;
}
