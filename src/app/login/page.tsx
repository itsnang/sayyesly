import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginScreen } from "@/features/auth/components/login-screen";
import { getCurrentUser, safeNextPath } from "@/lib/auth/session";
import { isTelegramLoginConfigured } from "@/lib/auth/telegram";
import {
  appendDraftToPath,
  extractDraftFromPath,
  GUEST_DRAFT_QUERY_PARAM,
  isPlausibleDraftToken,
  NEW_INVITE_PATH,
} from "@/lib/guest-draft-url";

export const metadata: Metadata = { title: "log in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const rawDraft = params[GUEST_DRAFT_QUERY_PARAM];
  const queryDraft = typeof rawDraft === "string" && isPlausibleDraftToken(rawDraft) ? rawDraft : null;
  const baseNext = safeNextPath(typeof params.next === "string" ? params.next : null, queryDraft ? NEW_INVITE_PATH : "/dashboard");
  const draft = queryDraft ?? extractDraftFromPath(baseNext);
  const next = appendDraftToPath(baseNext, draft);
  if (await getCurrentUser()) redirect(next);
  return (
    <LoginScreen
      next={next}
      draft={draft}
      error={typeof params.error === "string" ? params.error : null}
      available={isTelegramLoginConfigured()}
    />
  );
}
