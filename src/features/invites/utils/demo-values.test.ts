import { describe, expect, test } from "bun:test";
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
    );
    expect(loveNotesValues.themeId).toBe("love-notes");
    expect(loveNotesValues.recipientName).toBe("Maly");
    expect(loveNotesValues.question).toBe("dinner on Friday?");
    expect(loveNotesValues.imageUrl).toBe("/example.png");
    expect(loveNotesValues.songUrl).toContain("youtube.com");
  });
});
