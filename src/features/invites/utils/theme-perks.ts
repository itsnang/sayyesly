import { currentThemeId } from "@/lib/theme-ids";

export const FREE_STARTER_THEME_ID = "kitten-soft";

/** A Theme identified by its id, optionally carrying its database price in cents. */
export type ThemePerkSubject = string | { id: string; priceCents?: number | null | undefined };

export type ThemePerks = {
  /** 3-photo gallery attached to the Plan */
  planPhotos: boolean;
  /** Looping background Song */
  song: boolean;
  /** Clean 9:16 keepsake Story Card without the promotional footer */
  cleanStoryCard: boolean;
};

export type ExistingInvitePerks = {
  themeId: string;
  hasPlanPhotos: boolean;
  hasSong: boolean;
};

export type InvitePerkAccess = {
  /** Whether the Creator may attach or keep Plan photos on this Invite */
  planPhotos: boolean;
  /** Whether the Creator may attach or keep a looping Song on this Invite */
  song: boolean;
  /** Plan photos are permitted only because this existing free Invite already saved them */
  grandfatheredPlanPhotos: boolean;
  /** Song is permitted only because this existing free Invite already saved one */
  grandfatheredSong: boolean;
  /** Clean keepsake Story Card without the promotional "made with sayyesly" footer */
  cleanStoryCard: boolean;
};

export type PerkSaveCheck =
  | { ok: true }
  | {
      ok: false;
      blocked: { planPhotos: boolean; song: boolean };
      error: string;
    };

/**
 * Whether a Theme grants Paid perks (3-photo gallery, looping Song, clean keepsake
 * Story Card): any Theme priced above $0, or any Theme other than free Kitten Soft.
 */
export function hasPaidPerks(theme: ThemePerkSubject): boolean {
  if (typeof theme !== "string" && (theme.priceCents ?? 0) > 0) return true;
  const rawId = typeof theme === "string" ? theme : theme.id;
  const id = currentThemeId(rawId.trim());
  return id !== "" && id !== FREE_STARTER_THEME_ID;
}

/** Paid perks granted directly by a Theme, ignoring any grandfathering. */
export function themePerks(theme: ThemePerkSubject): ThemePerks {
  const paid = hasPaidPerks(theme);
  return {
    planPhotos: paid,
    song: paid,
    cleanStoryCard: paid,
  };
}

/** Whether the 9:16 Story Card renders the "made with sayyesly" attribution footer. */
export function showsStoryCardWatermark(theme: ThemePerkSubject): boolean {
  return !hasPaidPerks(theme);
}

/**
 * Effective perk access for an Invite being created (`existing === null`) or edited.
 * An existing free Kitten Soft Invite that already saved Plan photos or a Song keeps
 * access to those already-saved fields (grandfathering); switching a Paid Invite down
 * to Kitten Soft does not grandfather them.
 */
export function invitePerkAccess(theme: ThemePerkSubject, existing: ExistingInvitePerks | null): InvitePerkAccess {
  const paid = hasPaidPerks(theme);
  const existingIsFree = existing !== null && !hasPaidPerks(existing.themeId);
  const grandfatheredPlanPhotos = !paid && existingIsFree && existing.hasPlanPhotos;
  const grandfatheredSong = !paid && existingIsFree && existing.hasSong;

  return {
    planPhotos: paid || grandfatheredPlanPhotos,
    song: paid || grandfatheredSong,
    grandfatheredPlanPhotos,
    grandfatheredSong,
    cleanStoryCard: paid,
  };
}

/**
 * Server and studio gate for saving an Invite with Plan photos or a looping Song.
 */
export function evaluateThemePerksSave(input: {
  theme: ThemePerkSubject;
  hasPlanPhotos: boolean;
  hasSong: boolean;
  existing: ExistingInvitePerks | null;
}): PerkSaveCheck {
  const access = invitePerkAccess(input.theme, input.existing);
  const blockedPlanPhotos = input.hasPlanPhotos && !access.planPhotos;
  const blockedSong = input.hasSong && !access.song;

  if (!blockedPlanPhotos && !blockedSong) return { ok: true };

  if (blockedPlanPhotos && blockedSong) {
    return {
      ok: false,
      blocked: { planPhotos: true, song: true },
      error: "Photos and a Song come with any $0.99 Paid theme. Switch themes to keep them, or remove them to stay on free Kitten Soft.",
    };
  }
  if (blockedPlanPhotos) {
    return {
      ok: false,
      blocked: { planPhotos: true, song: false },
      error: "Plan photos come with any $0.99 Paid theme. Switch themes to keep them, or remove them to stay on free Kitten Soft.",
    };
  }
  return {
    ok: false,
    blocked: { planPhotos: false, song: true },
    error: "A looping Song comes with any $0.99 Paid theme. Switch themes to keep it, or clear it to stay on free Kitten Soft.",
  };
}

/**
 * Strips Paid-only fields (Plan photos and looping Song) when creating a fresh
 * Invite on a free Theme, e.g. duplicating an Invite whose target Theme is free
 * Kitten Soft so duplication never bypasses `saveInvite`'s Paid-perk gate.
 */
export function stripPaidPerksIfFree<
  T extends { planPhotos: unknown[]; songUrl: string | null; songStart: number; songLength: number },
>(theme: ThemePerkSubject, content: T, defaultSongLength = 30): T {
  if (hasPaidPerks(theme)) return content;
  return {
    ...content,
    planPhotos: [],
    songUrl: null,
    songStart: 0,
    songLength: defaultSongLength,
  };
}
