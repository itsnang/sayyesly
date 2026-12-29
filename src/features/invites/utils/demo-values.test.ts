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

const SWEET_FILE_CONTENT: ThemeContent = {
  question: { label: "Cover question" },
  picture: { label: "Cover Polaroid", whenEmpty: "hand-drawn buttercream cake" },
  note: true,
  planPhotos: false,
  stops: { label: "stop" },
  song: true,
  example: {
    question: "spend a slow *saturday* with me?",
    note: "Three little stops tucked into a folder for us.",
    picture: "/themes/sweet-file/cover-cake.png",
    planPhotos: [],
    planTitle: "Sweet File",
    stops: [
      {
        title: "Morning Pastries & Matcha",
        photos: [{ url: "/themes/sweet-file/pastry-box.png", alt: "Pastry box" }],
      },
      {
        title: "Warm Madeleines & Cake",
        photos: [{ url: "/themes/sweet-file/madeleines-tray.png", alt: "Madeleines tray" }],
      },
      {
        title: "Postcards & Tea",
        photos: [{ url: "/themes/sweet-file/wax-stamp-letter.png", alt: "Wax stamp letter" }],
      },
    ],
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

  test("builds the sweet-file multi-stop demo with hand-drawn assets, Last Night on Earth @ 26s/60s, and offered calendar slots", () => {
    const fixedNow = Date.parse("2026-06-10T05:00:00Z");
    const values = buildDemoFormValues({ id: "sweet-file", content: SWEET_FILE_CONTENT }, null, fixedNow);

    expect(values.themeId).toBe("sweet-file");
    expect(values.recipientName).toBe("you");
    expect(values.imageUrl).toBe("/themes/sweet-file/cover-cake.png");
    expect(values.planTitle).toBe("Sweet File");
    expect(values.planStops).toHaveLength(3);
    expect(values.songUrl).toBe("https://www.youtube.com/watch?v=BzWo-VxJU5I");
    expect(values.songStart).toBe(26);
    expect(values.songLength).toBe(60);
    expect(values.allowCustomTime).toBe(false);
    expect(values.timeSlots).toEqual([
      { date: "2026-06-11", time: "10:30" },
      { date: "2026-06-13", time: "13:30" },
      { date: "2026-06-15", time: "16:00" },
    ]);
  });

  test("applies Guest Draft customizations and Patisserie / Café Date preset onto sweet-file demo", () => {
    const values = buildDemoFormValues(
      { id: "sweet-file", content: SWEET_FILE_CONTENT },
      {
        themeId: "sweet-file",
        recipientName: "Maly",
        question: "madeleines & *matcha* on Sunday?",
        presetId: OccasionPresetId.PatisserieDate,
      },
    );

    expect(values.themeId).toBe("sweet-file");
    expect(values.recipientName).toBe("Maly");
    expect(values.question).toBe("madeleines & *matcha* on Sunday?");
    expect(values.planTitle).toBe("Patisserie Date");
    expect(values.planStops).toHaveLength(3);
    expect(values.planStops[0]!.photos[0]!.url).toBe("/themes/sweet-file/pastry-box.png");
    expect(values.songStart).toBe(26);
    expect(values.songLength).toBe(60);
  });
});
