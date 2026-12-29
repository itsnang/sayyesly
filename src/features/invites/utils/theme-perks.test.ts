import { describe, expect, test } from "bun:test";
import {
  evaluateThemePerksSave,
  FREE_STARTER_THEME_ID,
  hasPaidPerks,
  invitePerkAccess,
  showsStoryCardWatermark,
  stripPaidPerksIfFree,
  themePerks,
} from "./theme-perks";

describe("hasPaidPerks & themePerks", () => {
  test("free Kitten Soft does not grant Paid perks and keeps the Story Card watermark", () => {
    expect(hasPaidPerks(FREE_STARTER_THEME_ID)).toBe(false);
    expect(hasPaidPerks({ id: "kitten-soft", priceCents: 0 })).toBe(false);
    expect(themePerks("kitten-soft")).toEqual({
      planPhotos: false,
      song: false,
      cleanStoryCard: false,
    });
    expect(showsStoryCardWatermark("kitten-soft")).toBe(true);
  });

  test.each(["love-notes", "valentine-kitten", "sweet-file", "envelope", "binder", "kitten-night", "christmas-cat", "love-letter"])(
    "Paid theme %s unlocks photos, looping Song, and a clean Story Card",
    (themeId) => {
      expect(hasPaidPerks(themeId)).toBe(true);
      expect(themePerks(themeId)).toEqual({
        planPhotos: true,
        song: true,
        cleanStoryCard: true,
      });
      expect(showsStoryCardWatermark(themeId)).toBe(false);
    },
  );

  test("any theme priced above $0 grants Paid perks regardless of id", () => {
    expect(hasPaidPerks({ id: "kitten-soft", priceCents: 99 })).toBe(true);
    expect(hasPaidPerks({ id: "custom-drop", priceCents: 99 })).toBe(true);
    expect(showsStoryCardWatermark({ id: "kitten-soft", priceCents: 99 })).toBe(false);
  });

  test("blank theme id does not grant Paid perks", () => {
    expect(hasPaidPerks("")).toBe(false);
    expect(hasPaidPerks("   ")).toBe(false);
  });
});

describe("invitePerkAccess & evaluateThemePerksSave", () => {
  test("new free Kitten Soft Invite allows saving without photos or a Song", () => {
    const access = invitePerkAccess({ id: "kitten-soft", priceCents: 0 }, null);
    expect(access).toEqual({
      planPhotos: false,
      song: false,
      grandfatheredPlanPhotos: false,
      grandfatheredSong: false,
      cleanStoryCard: false,
    });

    expect(
      evaluateThemePerksSave({
        theme: { id: "kitten-soft", priceCents: 0 },
        hasPlanPhotos: false,
        hasSong: false,
        existing: null,
      }),
    ).toEqual({ ok: true });
  });

  test("new free Kitten Soft Invite blocks newly attached photos, Song, or both with clear upgrade errors", () => {
    const photosOnly = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: false,
      existing: null,
    });
    expect(photosOnly.ok).toBe(false);
    if (!photosOnly.ok) {
      expect(photosOnly.blocked).toEqual({ planPhotos: true, song: false });
      expect(photosOnly.error).toContain("$0.99");
    }

    const songOnly = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: false,
      hasSong: true,
      existing: null,
    });
    expect(songOnly.ok).toBe(false);
    if (!songOnly.ok) {
      expect(songOnly.blocked).toEqual({ planPhotos: false, song: true });
      expect(songOnly.error).toContain("$0.99");
    }

    const both = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: true,
      existing: null,
    });
    expect(both.ok).toBe(false);
    if (!both.ok) {
      expect(both.blocked).toEqual({ planPhotos: true, song: true });
      expect(both.error).toContain("$0.99");
    }
  });

  test("existing Kitten Soft Invite with saved photos is grandfathered for photos, but still blocks adding a brand-new Song", () => {
    const existing = { themeId: "kitten-soft", hasPlanPhotos: true, hasSong: false };
    expect(invitePerkAccess("kitten-soft", existing)).toEqual({
      planPhotos: true,
      song: false,
      grandfatheredPlanPhotos: true,
      grandfatheredSong: false,
      cleanStoryCard: false,
    });

    expect(
      evaluateThemePerksSave({
        theme: "kitten-soft",
        hasPlanPhotos: true,
        hasSong: false,
        existing,
      }),
    ).toEqual({ ok: true });

    const addingSong = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: true,
      existing,
    });
    expect(addingSong.ok).toBe(false);
    if (!addingSong.ok) {
      expect(addingSong.blocked).toEqual({ planPhotos: false, song: true });
    }
  });

  test("existing Kitten Soft Invite with saved Song is grandfathered for Song, but still blocks adding brand-new photos", () => {
    const existing = { themeId: "kitten-soft", hasPlanPhotos: false, hasSong: true };
    expect(invitePerkAccess("kitten-soft", existing)).toEqual({
      planPhotos: false,
      song: true,
      grandfatheredPlanPhotos: false,
      grandfatheredSong: true,
      cleanStoryCard: false,
    });

    expect(
      evaluateThemePerksSave({
        theme: "kitten-soft",
        hasPlanPhotos: false,
        hasSong: true,
        existing,
      }),
    ).toEqual({ ok: true });

    const addingPhotos = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: true,
      existing,
    });
    expect(addingPhotos.ok).toBe(false);
    if (!addingPhotos.ok) {
      expect(addingPhotos.blocked).toEqual({ planPhotos: true, song: false });
    }
  });

  test("existing Kitten Soft Invite with both saved photos and Song preserves both", () => {
    const existing = { themeId: "kitten-soft", hasPlanPhotos: true, hasSong: true };
    expect(
      evaluateThemePerksSave({
        theme: "kitten-soft",
        hasPlanPhotos: true,
        hasSong: true,
        existing,
      }),
    ).toEqual({ ok: true });
  });

  test("switching an existing Paid-theme Invite down to Kitten Soft does not grandfather Paid perks", () => {
    const existing = { themeId: "love-notes", hasPlanPhotos: true, hasSong: true };
    expect(invitePerkAccess("kitten-soft", existing)).toEqual({
      planPhotos: false,
      song: false,
      grandfatheredPlanPhotos: false,
      grandfatheredSong: false,
      cleanStoryCard: false,
    });

    const downgrade = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: true,
      existing,
    });
    expect(downgrade.ok).toBe(false);
    if (!downgrade.ok) {
      expect(downgrade.blocked).toEqual({ planPhotos: true, song: true });
    }
  });

  test("Paid theme allows both photos and Song on new and existing Invites", () => {
    expect(
      evaluateThemePerksSave({
        theme: { id: "love-notes", priceCents: 99 },
        hasPlanPhotos: true,
        hasSong: true,
        existing: null,
      }),
    ).toEqual({ ok: true });

    expect(
      evaluateThemePerksSave({
        theme: { id: "valentine-kitten", priceCents: 99 },
        hasPlanPhotos: true,
        hasSong: true,
        existing: { themeId: "kitten-soft", hasPlanPhotos: false, hasSong: false },
      }),
    ).toEqual({ ok: true });
  });
});

describe("stripPaidPerksIfFree", () => {
  const sampleContent: {
    themeId: string;
    question: string;
    planPhotos: Array<{ url: string; alt: string }>;
    songUrl: string | null;
    songStart: number;
    songLength: number;
  } = {
    themeId: "kitten-soft",
    question: "dinner?",
    planPhotos: [{ url: "https://img.example/1.jpg", alt: "cafe" }],
    songUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    songStart: 42,
    songLength: 60,
  };

  test("strips planPhotos and song fields when target Theme is free Kitten Soft", () => {
    expect(stripPaidPerksIfFree("kitten-soft", sampleContent)).toEqual({
      ...sampleContent,
      planPhotos: [],
      songUrl: null,
      songStart: 0,
      songLength: 30,
    });
  });

  test("preserves planPhotos and song fields when target Theme is Paid", () => {
    expect(stripPaidPerksIfFree("love-notes", sampleContent)).toEqual(sampleContent);
    expect(stripPaidPerksIfFree({ id: "kitten-soft", priceCents: 99 }, sampleContent)).toEqual(sampleContent);
  });
});
