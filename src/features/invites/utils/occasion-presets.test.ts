import { describe, expect, test } from "bun:test";
import { TimeOfDay } from "@/lib/enums";
import { getOccasionPreset, OCCASION_PRESETS, OccasionPresetId, occasionPresetPatch } from "./occasion-presets";

const byId = (id: OccasionPresetId) => {
  const preset = getOccasionPreset(id);
  if (!preset) throw new Error(`Missing preset ${id}`);
  return preset;
};

describe("occasionPresetPatch", () => {
  test("includes all nine expected occasion preset chips with Valentine presets first", () => {
    expect(OCCASION_PRESETS.map((p) => p.label)).toEqual([
      "Be My Valentine 💌",
      "Cupid Kitten 💘",
      "Valentine's Chapters",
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

  test("clones planStops so mutating a returned patch never mutates future patches", () => {
    const chapters = byId(OccasionPresetId.ValentineChapters);
    const patch = occasionPresetPatch(chapters, ["kitten-soft", "binder"]);
    patch.planStops[0]!.title = "MUTATED";

    const freshPatch = occasionPresetPatch(chapters, ["kitten-soft", "binder"]);
    expect(freshPatch.planStops[0]!.title).not.toBe("MUTATED");
  });
});
