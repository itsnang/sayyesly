import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ThemePreview } from "@/features/invites/components/theme-preview";
import { DEFAULT_THEME_ID, getTheme, hasTheme } from "@/features/invites/themes";
import { buildDemoFormValues } from "@/features/invites/utils/demo-values";
import { decodeGuestDraft } from "@/features/invites/utils/guest-draft";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
import { GUEST_DRAFT_QUERY_PARAM } from "@/lib/guest-draft-url";
import { LOCALE_COOKIE_NAME, parseLocale } from "@/lib/i18n";
import { BASE_OPEN_GRAPH, BASE_TWITTER, SITE_TITLE } from "@/lib/site";

const DEMO_TITLE = "Try a demo invite";
const DEMO_DESCRIPTION =
  "Open a real sayyesly invite: the question, the plan and a time to pick, just as the person you ask would see it.";

export const metadata: Metadata = {
  title: DEMO_TITLE,
  description: DEMO_DESCRIPTION,
  alternates: { canonical: "/demo" },
  openGraph: { ...BASE_OPEN_GRAPH, url: "/demo", title: `${DEMO_TITLE} · ${SITE_TITLE}`, description: DEMO_DESCRIPTION },
  twitter: { ...BASE_TWITTER, title: `${DEMO_TITLE} · ${SITE_TITLE}`, description: DEMO_DESCRIPTION },
};

export default async function DemoPage({ searchParams }: PageProps<"/demo">) {
  const [params, cookieStore] = await Promise.all([searchParams, cookies()]);
  const locale = parseLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  const requested = params.theme;
  const rawDraft = params[GUEST_DRAFT_QUERY_PARAM];
  const initialDraft = decodeGuestDraft(typeof rawDraft === "string" ? rawDraft : null);

  const resolvedId =
    typeof requested === "string" && hasTheme(requested)
      ? requested
      : initialDraft && hasTheme(initialDraft.themeId)
        ? initialDraft.themeId
        : DEFAULT_THEME_ID;
  const theme = getTheme(resolvedId) ?? getTheme(DEFAULT_THEME_ID);
  if (!theme) notFound();

  const values = buildDemoFormValues(theme, initialDraft, locale);

  return (
    <>
      <ThemePreview fixedValues={values} initialDraft={initialDraft ?? undefined} demoMode />
      <TrackOnMount key={`track-${theme.id}`} event="demo_opened" props={{ theme: theme.id }} />
    </>
  );
}
