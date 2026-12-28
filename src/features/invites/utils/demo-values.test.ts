import { describe, expect, test } from "bun:test";
import { Locale } from "@/lib/i18n/locale";
import type { ThemeContent } from "../themes/types";
import { buildDemoFormValues } from "./demo-values";
import { OccasionPresetId } from "./occasion-presets";

const SINGLE_PLACE_CONTENT: ThemeContent = {
  question: { label: "Question" },
  picture: { label: "Photo", whenEmpty: "illustration" },
  note: true,
  planPhotos: true,
  stops: false,
  song: true,
  example: {
    question: "Will you be my *valentine*?",
    note: "A note",
    picture: "/example.png",
    planPhotos: [{ url: "/plan.png", alt: "plan" }],
  },
};

const STOPS_CONTENT: ThemeContent = {
  question: { label: "Question" },
  picture: false,
  note: true,
  planPhotos: true,
  stops: { label: "chapter" },
  song: true,
  example: {
    question: "spend *today* with me?",
    note: "Three chapters",
    picture: null,
    planPhotos: [],
    planTitle: "Example Chapters",
    stops: [{ title: "Stop 1", photos: [] }],
  },
};

describe("buildDemoFormValues", () => {
  test("switches cleanly from a preset-selected Theme back to another Theme while keeping custom name and question", () => {
    const binderValues = buildDemoFormValues(
      { id: "binder", content: STOPS_CONTENT },
      {
        themeId: "binder",
        recipientName: "Maly",
        question: "spend *valentine's* day with me?",
        presetId: OccasionPresetId.ValentineChapters,
      },
      Locale.En,
    );
    expect(binderValues.themeId).toBe("binder");
    expect(binderValues.recipientName).toBe("Maly");
    expect(binderValues.planStops).toHaveLength(3);

    // Switching back to Love Notes must immediately target love-notes while keeping the visitor's customizations.
    const loveNotesValues = buildDemoFormValues(
      { id: "love-notes", content: SINGLE_PLACE_CONTENT },
      {
        themeId: "love-notes",
        recipientName: "Maly",
        question: "dinner on Friday?",
        presetId: OccasionPresetId.ValentineChapters,
      },
      Locale.En,
    );
    expect(loveNotesValues.themeId).toBe("love-notes");
    expect(loveNotesValues.recipientName).toBe("Maly");
    expect(loveNotesValues.question).toBe("dinner on Friday?");
    expect(loveNotesValues.imageUrl).toBe("/example.png");
    expect(loveNotesValues.songUrl).toContain("youtube.com");
  });

  test("applies Khmer preset copy when locale is km", () => {
    const kmValues = buildDemoFormValues(
      { id: "binder", content: STOPS_CONTENT },
      {
        themeId: "binder",
        recipientName: "ម៉ាលី",
        presetId: OccasionPresetId.ValentineChapters,
      },
      Locale.Km,
    );

    expect(kmValues.themeId).toBe("binder");
    expect(kmValues.recipientName).toBe("ម៉ាលី");
    expect(/[\u1780-\u17FF]/.test(kmValues.question)).toBe(true);
    expect(/[\u1780-\u17FF]/.test(kmValues.planTitle)).toBe(true);
  });
});
