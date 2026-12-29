// Every analytics event and the only properties it may carry: a Theme id, an
// Answer kind or which button. Never free text (names, questions, notes).
// Adding an event here is the whole change; a typo elsewhere fails typecheck.

import type { BoothFilmLookId, BoothFrameId } from "@/lib/booth-enums";
import type { AnswerKind, EnumValue } from "@/lib/enums";

type NoProps = Record<string, never>;

/** Which "Make an invite" button on the landing page was clicked. */
export const CtaLocation = { Hero: "hero", Nav: "nav", Pricing: "pricing", Scrapbook: "scrapbook", Studio: "studio", Closing: "closing" } as const;
export type CtaLocation = EnumValue<typeof CtaLocation>;

/** Which calendar target the Recipient chose after saying Yes. */
export const CalendarProvider = { Google: "google", Ics: "ics" } as const;
export type CalendarProvider = EnumValue<typeof CalendarProvider>;

/** Which share action the Creator used from SharePanel. */
export const ShareChannel = { Telegram: "telegram", Native: "native", Copy: "copy" } as const;
export type ShareChannel = EnumValue<typeof ShareChannel>;

/** How a visitor saved or shared a printed photostrip from the photobooth. */
export const BoothSaveChannel = { Download: "download", Share: "share" } as const;
export type BoothSaveChannel = EnumValue<typeof BoothSaveChannel>;

export type AnalyticsEvents = {
  make_invite_clicked: { location: CtaLocation };
  make_your_own_clicked: { theme: string };
  story_card_saved: { theme: string };
  calendar_added: { theme: string; provider: CalendarProvider };
  demo_opened: { theme: string };
  demo_answered: { theme: string; kind: AnswerKind };
  demo_cta_clicked: { theme: string };
  booth_opened: NoProps;
  booth_strip_printed: { frame: BoothFrameId; look: BoothFilmLookId };
  booth_strip_saved: { frame: BoothFrameId; channel: BoothSaveChannel };
  booth_to_invite_clicked: { frame: BoothFrameId };
  login_started: NoProps;
  creator_signed_up: { canDm: boolean };
  login_completed: { canDm: boolean };
  invite_created: { theme: string };
  link_copied: NoProps;
  link_shared: { channel: ShareChannel };
  invite_opened: { theme: string };
  invite_answered: { kind: AnswerKind; theme: string; noDodges: number; hasSong: boolean };
  /** The Creator cleared an Answer so the Recipient can answer again; `kind` is the Answer cleared */
  invite_reopened: { theme: string; kind: AnswerKind };
  checkout_opened: { theme: string };
  theme_paid: { theme: string };
  bundle_paid: { bundle: string };
};

export type AnalyticsEvent = keyof AnalyticsEvents;

/** The props argument, optional for events that take none. */
export type PropsArg<E extends AnalyticsEvent> = AnalyticsEvents[E] extends NoProps ? [] : [AnalyticsEvents[E]];
