import { describe, expect, test } from "bun:test";
import { TimeOfDay } from "@/lib/enums";
import { getOccasionPreset, OCCASION_PRESETS, OccasionPresetId, occasionPresetPatch } from "./occasion-presets";

const byId = (id: OccasionPresetId) => {
  const preset = getOccasionPreset(id);
  if (!preset) throw new Error(`Missing preset ${id}`);
  return preset;
};

describe("occasionPresetPatch", () => {
  test("includes all ten expected occasion preset chips with Valentine presets first", () => {
    expect(OCCASION_PRESETS.map((p) => p.label)).toEqual([
      "Be My Valentine 💌",
      "Cupid Kitten 💘",
      "Valentine's Chapters",
      "Patisserie / Café Date",
      "Christmas 🎄",
      "Coffee / Matcha",
      "Dinner Date",
      "Weekend Chapters",
      "Forgive Me 🥺",
      "Movie Night",
    ]);
  });

  test("Be My Valentine preset switches to love-notes only when offered", () => {
    const preset = byId(OccasionPresetId.Valentine);
    const patchWithTheme = occasionPresetPatch(preset, ["kitten-soft", "love-notes"]);
    expect(patchWithTheme.themeId).toBe("love-notes");
    expect(patchWithTheme.question).toBe("Will you be my *valentine*?");
    expect(patchWithTheme.timeOfDay).toBe(TimeOfDay.Evening);
    expect(patchWithTheme.planStops).toEqual([]);
    expect(occasionPresetPatch(preset, ["kitten-soft"]).themeId).toBeUndefined();
  });

  test("Cupid Kitten preset switches to valentine-kitten only when offered", () => {
    const preset = byId(OccasionPresetId.ValentineKitten);
    const patchWithTheme = occasionPresetPatch(preset, ["kitten-soft", "valentine-kitten"]);
    expect(patchWithTheme.themeId).toBe("valentine-kitten");
    expect(patchWithTheme.question).toBe("will you be my *valentine*?");
    expect(patchWithTheme.timeOfDay).toBe(TimeOfDay.Evening);
    expect(patchWithTheme.planStops).toEqual([]);
    expect(occasionPresetPatch(preset, ["kitten-soft"]).themeId).toBeUndefined();
  });

  test("Valentine's Chapters preset switches to binder when offered and fills three stops", () => {
    const preset = byId(OccasionPresetId.ValentineChapters);
    const patch = occasionPresetPatch(preset, ["kitten-soft", "binder"]);
    expect(patch.themeId).toBe("binder");
    expect(patch.timeOfDay).toBe(TimeOfDay.Afternoon);
    expect(patch.planTitle).toBe("Our Valentine's Day");
    expect(patch.planStops).toHaveLength(3);
    expect(occasionPresetPatch(preset, ["kitten-soft"]).themeId).toBeUndefined();
  });

  test("Christmas preset switches to christmas-cat only when offered", () => {
    const preset = byId(OccasionPresetId.Christmas);
    expect(occasionPresetPatch(preset, ["kitten-soft", "christmas-cat"]).themeId).toBe("christmas-cat");
    expect(occasionPresetPatch(preset, ["kitten-soft"]).themeId).toBeUndefined();
  });

  test("Weekend Chapters preset switches to binder when offered and fills three stops", () => {
    const preset = byId(OccasionPresetId.WeekendChapters);
    const patch = occasionPresetPatch(preset, ["kitten-soft", "binder"]);
    expect(patch.themeId).toBe("binder");
    expect(patch.timeOfDay).toBe(TimeOfDay.Lunch);
    expect(patch.planTitle).toBe("The Weekend Chapters");
    expect(patch.planStops).toHaveLength(3);
  });

  test("single-place presets clear multi-stop fields and do not force a theme", () => {
    const preset = byId(OccasionPresetId.Coffee);
    const patch = occasionPresetPatch(preset, ["kitten-soft", "christmas-cat", "binder"]);
    expect(patch.themeId).toBeUndefined();
    expect(patch.timeOfDay).toBe(TimeOfDay.Afternoon);
    expect(patch.planStops).toEqual([]);
    expect(patch.planTitle).toBe("");
    expect(patch.planPlace.length).toBeGreaterThan(0);
  });

  test("Patisserie / Café Date preset switches to sweet-file when offered and fills three hand-drawn stops", () => {
    const preset = byId(OccasionPresetId.PatisserieDate);
    const patch = occasionPresetPatch(preset, ["kitten-soft", "sweet-file"]);
    expect(patch.themeId).toBe("sweet-file");
    expect(patch.timeOfDay).toBe(TimeOfDay.Afternoon);
    expect(patch.planTitle).toBe("Patisserie Date");
    expect(patch.planStops).toHaveLength(3);
    for (const stop of patch.planStops) {
      expect(stop.photos.length).toBeGreaterThan(0);
      for (const photo of stop.photos) {
        expect(photo.url.startsWith("/themes/sweet-file/")).toBe(true);
      }
      expect(stop.place.toLowerCase()).not.toContain("lolakura");
      expect(stop.place.toLowerCase()).not.toContain("lola lab");
    }
    expect(occasionPresetPatch(preset, ["kitten-soft"]).themeId).toBeUndefined();
  });

  test("clones planStops and their photos so mutating a returned patch never mutates future patches", () => {
    const chapters = byId(OccasionPresetId.ValentineChapters);
    const patch = occasionPresetPatch(chapters, ["kitten-soft", "binder"]);
    patch.planStops[0]!.title = "MUTATED";

    const freshPatch = occasionPresetPatch(chapters, ["kitten-soft", "binder"]);
    expect(freshPatch.planStops[0]!.title).not.toBe("MUTATED");

    const patisserie = byId(OccasionPresetId.PatisserieDate);
    const patisseriePatch = occasionPresetPatch(patisserie, ["sweet-file"]);
    patisseriePatch.planStops[0]!.photos[0]!.caption = "MUTATED";

    const freshPatisserie = occasionPresetPatch(patisserie, ["sweet-file"]);
    expect(freshPatisserie.planStops[0]!.photos[0]!.caption).not.toBe("MUTATED");
  });
});
