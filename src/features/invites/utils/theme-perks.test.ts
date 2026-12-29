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
  test("free Kitten Soft allows Plan photos, gates Song, and keeps the Story Card watermark", () => {
    expect(hasPaidPerks(FREE_STARTER_THEME_ID)).toBe(false);
    expect(hasPaidPerks({ id: "kitten-soft", priceCents: 0 })).toBe(false);
    expect(themePerks("kitten-soft")).toEqual({
      planPhotos: true,
      song: false,
      cleanStoryCard: false,
    });
    expect(showsStoryCardWatermark("kitten-soft")).toBe(true);
  });

  test.each(["love-notes", "valentine-kitten", "lookbook", "envelope", "binder", "kitten-night", "christmas-cat", "love-letter"])(
    "Paid theme %s unlocks Plan photos, looping Song, and a clean Story Card",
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
  test("new free Kitten Soft Invite allows Plan photos (up to 3) without a Song", () => {
    const access = invitePerkAccess({ id: "kitten-soft", priceCents: 0 }, null);
    expect(access).toEqual({
      planPhotos: true,
      song: false,
      grandfatheredPlanPhotos: false,
      grandfatheredSong: false,
      cleanStoryCard: false,
    });

    expect(
      evaluateThemePerksSave({
        theme: { id: "kitten-soft", priceCents: 0 },
        hasPlanPhotos: true,
        hasSong: false,
        existing: null,
      }),
    ).toEqual({ ok: true });
  });

  test("new free Kitten Soft Invite blocks a newly attached Song with a clear upgrade error", () => {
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

    const withPhotos = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: true,
      existing: null,
    });
    expect(withPhotos.ok).toBe(false);
    if (!withPhotos.ok) {
      expect(withPhotos.blocked).toEqual({ planPhotos: false, song: true });
      expect(withPhotos.error).toContain("$0.99");
    }
  });

  test("existing Kitten Soft Invite with saved Song is grandfathered for Song and still allows Plan photos", () => {
    const existing = { themeId: "kitten-soft", hasPlanPhotos: false, hasSong: true };
    expect(invitePerkAccess("kitten-soft", existing)).toEqual({
      planPhotos: true,
      song: true,
      grandfatheredPlanPhotos: false,
      grandfatheredSong: true,
      cleanStoryCard: false,
    });

    expect(
      evaluateThemePerksSave({
        theme: "kitten-soft",
        hasPlanPhotos: true,
        hasSong: true,
        existing,
      }),
    ).toEqual({ ok: true });
  });

  test("switching an existing Paid-theme Invite down to Kitten Soft keeps photos allowed but does not grandfather Song", () => {
    const existing = { themeId: "love-notes", hasPlanPhotos: true, hasSong: true };
    expect(invitePerkAccess("kitten-soft", existing)).toEqual({
      planPhotos: true,
      song: false,
      grandfatheredPlanPhotos: false,
      grandfatheredSong: false,
      cleanStoryCard: false,
    });

    const downgradeWithSong = evaluateThemePerksSave({
      theme: "kitten-soft",
      hasPlanPhotos: true,
      hasSong: true,
      existing,
    });
    expect(downgradeWithSong.ok).toBe(false);
    if (!downgradeWithSong.ok) {
      expect(downgradeWithSong.blocked).toEqual({ planPhotos: false, song: true });
    }

    expect(
      evaluateThemePerksSave({
        theme: "kitten-soft",
        hasPlanPhotos: true,
        hasSong: false,
        existing,
      }),
    ).toEqual({ ok: true });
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

  test("strips Paid-only song fields while keeping planPhotos when target Theme is free Kitten Soft", () => {
    expect(stripPaidPerksIfFree("kitten-soft", sampleContent)).toEqual({
      ...sampleContent,
      planPhotos: sampleContent.planPhotos,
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
