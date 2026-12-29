import { utcToZonedParts } from "@/lib/time";
import type { InviteFormValues } from "../schemas";
import type { ThemeDefinition } from "../themes/types";
import { withExample } from "./example";
import { applyGuestDraftToForm, type GuestDraft } from "./guest-draft";
import { blankInviteForm } from "./invite-content";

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

const DAY_MS = 86_400_000;

/**
 * Upcoming offered Time slots for the Sweet File demo so the monthly hairline
 * calendar immediately shows its hand-drawn ink circles and crimson captions.
 */
function sweetFileDemoTimeSlots(timezone: string, now: number): InviteFormValues["timeSlots"] {
  return [
    { date: utcToZonedParts(new Date(now + 1 * DAY_MS), timezone).date, time: "10:30" },
    { date: utcToZonedParts(new Date(now + 3 * DAY_MS), timezone).date, time: "13:30" },
    { date: utcToZonedParts(new Date(now + 5 * DAY_MS), timezone).date, time: "16:00" },
  ];
}

/**
 * Builds the live form values for `/demo` for `theme`, optionally applying a
 * visitor's `draft` (customized name, question, and/or Occasion Preset)
 * while always targeting `theme.id`.
 */
export function buildDemoFormValues(
  theme: Pick<ThemeDefinition, "id" | "content">,
  draft: GuestDraft | null,
  now = Date.now(),
): InviteFormValues {
  // A Theme with several Stops shows its own example Stops; a plain activity would stand in for them instead.
  const baseOverrides = theme.content.stops
    ? { recipientName: DEMO_OVERRIDES.recipientName, ...DEMO_SONG }
    : DEMO_OVERRIDES;
  const baseForm = blankInviteForm(theme.id, baseOverrides);
  const sweetFileOverrides =
    theme.id === "sweet-file"
      ? {
          allowCustomTime: false,
          timeSlots: sweetFileDemoTimeSlots(baseForm.timezone, now),
        }
      : {};
  const seededForm: InviteFormValues = { ...baseForm, ...sweetFileOverrides };
  const draftForm = draft ? applyGuestDraftToForm(seededForm, { ...draft, themeId: theme.id }) : seededForm;
  return withExample(draftForm, theme.content, now).values;
}
