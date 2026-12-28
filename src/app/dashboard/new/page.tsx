import { redirect } from "next/navigation";
import { appendDraftToPath, GUEST_DRAFT_QUERY_PARAM, NEW_INVITE_PATH } from "@/lib/guest-draft-url";
import { currentThemeId } from "@/lib/theme-ids";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Alias for `/dashboard/invites/new` that preserves `?theme=` and `?draft=`. */
export default async function DashboardNewRedirectPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const rawTheme = typeof query.theme === "string" ? query.theme.trim() : "";
  const requestedTheme = rawTheme ? currentThemeId(rawTheme) : null;
  const rawDraft = typeof query[GUEST_DRAFT_QUERY_PARAM] === "string" ? query[GUEST_DRAFT_QUERY_PARAM] : null;
  const base = requestedTheme ? `${NEW_INVITE_PATH}?theme=${encodeURIComponent(requestedTheme)}` : NEW_INVITE_PATH;
  redirect(appendDraftToPath(base, rawDraft));
}
