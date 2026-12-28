import type { Metadata } from "next";
import { currentThemeId } from "@/lib/theme-ids";
import type { QuestionSegment } from "../types";
import { questionText } from "./question";

const DEFAULT_TITLE = "someone has a question for you";
const DEFAULT_DESCRIPTION = "someone has a question for you 💌";

type TeaserCopy = {
  title: string;
  description: string;
};

// Themes whose opening mechanic is a reveal use spoiler-free curiosity copy in
// link previews instead of giving away the question before the Recipient taps.
const THEME_TEASERS: Record<string, TeaserCopy> = {
  envelope: {
    title: "A sealed letter for you",
    description: "Someone sealed an invite just for you — tap to open.",
  },
  binder: {
    title: "Chapters planned for you",
    description: "Someone put together a little notebook plan for you — flip inside.",
  },
  "love-notes": {
    title: "A sealed love note for you",
    description: "Someone sealed a love note just for you — tap to break the wax seal.",
  },
};

// Question-first Themes that keep the question title with a Theme-matched description.
const THEME_DESCRIPTIONS: Record<string, string> = {
  "christmas-cat": "someone has a festive question for you 🎄",
  "valentine-kitten": "someone has a valentine question for you 💘",
};

export type PreviewInviteInput = {
  themeId: string;
  question: QuestionSegment[];
};

export type BuildInviteMetadataInput = {
  invite: PreviewInviteInput | null;
  path: string;
  siteName: string;
};

/**
 * Builds link-preview metadata for an Invite.
 * Reveal-based Themes return spoiler-free teasers; question-first Themes show the
 * question text. Never reads or exposes the Recipient's name.
 */
export function buildInviteMetadata({ invite, path, siteName }: BuildInviteMetadataInput): Metadata {
  if (!invite) return { title: "invite not found", robots: { index: false, follow: false } };

  const themeId = currentThemeId(invite.themeId);
  const teaser = THEME_TEASERS[themeId];
  const title = teaser ? teaser.title : questionText(invite.question).trim() || DEFAULT_TITLE;
  const description = teaser ? teaser.description : (THEME_DESCRIPTIONS[themeId] ?? DEFAULT_DESCRIPTION);

  return {
    // The Recipient's tab shows just the preview title, without the site's " · sayyesly" suffix.
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: { index: false, follow: false },
    openGraph: { type: "website", siteName, url: path, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}
