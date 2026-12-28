import { cookies } from "next/headers";
import { InviteStudio } from "../_components/invite-studio";
import { getThemeChoices } from "@/features/invites/server/theme-choices";
import { DEFAULT_THEME_ID } from "@/features/invites/themes";
import { applyGuestDraftToForm, decodeGuestDraft } from "@/features/invites/utils/guest-draft";
import { blankInviteForm } from "@/features/invites/utils/invite-content";
import { requireUser } from "@/lib/auth/session";
import { appendDraftToPath, GUEST_DRAFT_QUERY_PARAM, NEW_INVITE_PATH } from "@/lib/guest-draft-url";
import { LOCALE_COOKIE_NAME, parseLocale } from "@/lib/i18n";
import { isUploadConfigured } from "@/lib/storage/r2";
import { currentThemeId } from "@/lib/theme-ids";

export default async function NewInvitePage({ searchParams }: PageProps<"/dashboard/invites/new">) {
  const [query, cookieStore] = await Promise.all([searchParams, cookies()]);
  const locale = parseLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  const rawTheme = typeof query.theme === "string" ? query.theme.trim() : "";
  const requestedTheme = rawTheme ? currentThemeId(rawTheme) : null;
  const rawDraft = typeof query[GUEST_DRAFT_QUERY_PARAM] === "string" ? query[GUEST_DRAFT_QUERY_PARAM] : null;
  const baseNext = requestedTheme ? `${NEW_INVITE_PATH}?theme=${encodeURIComponent(requestedTheme)}` : NEW_INVITE_PATH;
  const next = appendDraftToPath(baseNext, rawDraft);

  const user = await requireUser(next);
  const themes = await getThemeChoices(user.id);
  const availableThemeIds = themes.map((t) => t.id);
  const draft = decodeGuestDraft(rawDraft);
  const initialThemeId = requestedTheme && availableThemeIds.includes(requestedTheme) ? requestedTheme : DEFAULT_THEME_ID;
  const baseDefaults = blankInviteForm(initialThemeId);
  const defaults = draft ? applyGuestDraftToForm(baseDefaults, draft, availableThemeIds, locale) : baseDefaults;

  return <InviteStudio inviteId={null} defaults={defaults} answered={false} themes={themes} uploadsEnabled={isUploadConfigured()} />;
}
