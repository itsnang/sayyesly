import { describe, expect, test } from "bun:test";
import { TimeOfDay } from "@/lib/enums";
import { OCCASION_PRESETS, OccasionPresetId, occasionPresetPatch } from "./occasion-presets";

const byId = (id: OccasionPresetId) => {
  const preset = OCCASION_PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`Missing preset ${id}`);
  return preset;
};

describe("occasionPresetPatch", () => {
  test("includes all six expected occasion preset chips", () => {
    expect(OCCASION_PRESETS.map((p) => p.label)).toEqual([
      "Christmas 🎄",
      "Coffee / Matcha",
      "Dinner Date",
      "Weekend Chapters",
      "Forgive Me 🥺",
      "Movie Night",
    ]);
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
});
