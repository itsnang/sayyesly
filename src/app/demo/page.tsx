import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThemePreview } from "@/features/invites/components/theme-preview";
import { DEFAULT_THEME_ID, getTheme, hasTheme } from "@/features/invites/themes";
import { withExample } from "@/features/invites/utils/example";
import { blankInviteForm } from "@/features/invites/utils/invite-content";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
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

// A public example invite: the Theme's own example (the same one the studio
// preview shows) with a plan and an embeddable demo song ("Last Night on Earth"
// by Green Day, starting at 0:26 right as "I text a postcard, sent to you" enters).
// Answers stay in the browser: nothing is saved or sent.
const DEMO_SONG = {
  songUrl: "https://www.youtube.com/watch?v=BzWo-VxJU5I",
  songStart: 26,
  songLength: 60,
} as const;

const DEMO_OVERRIDES = {
  recipientName: "you",
  // No real place: the demo shouldn't look like it's promoting a venue. The
  // Theme's example picture and plan photos are drawings, so they stay.
  planActivity: "dinner, then a walk",
  ...DEMO_SONG,
};

export default async function DemoPage({ searchParams }: PageProps<"/demo">) {
  const { theme: requested } = await searchParams;
  const resolvedId = typeof requested === "string" && hasTheme(requested) ? requested : DEFAULT_THEME_ID;
  const theme = getTheme(resolvedId) ?? getTheme(DEFAULT_THEME_ID);
  if (!theme) notFound();
  // A Theme with several Stops shows its own example Stops; a plain activity would stand in for them instead.
  const overrides = theme.content.stops ? { recipientName: DEMO_OVERRIDES.recipientName, ...DEMO_SONG } : DEMO_OVERRIDES;
  const { values } = withExample(blankInviteForm(theme.id, overrides), theme.content);
  return (
    <>
      <ThemePreview key={`preview-${theme.id}`} fixedValues={values} demoMode />
      <TrackOnMount key={`track-${theme.id}`} event="demo_opened" props={{ theme: theme.id }} />
    </>
  );
}
