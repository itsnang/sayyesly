import { describe, expect, test } from "bun:test";
import { TimeOfDay } from "@/lib/enums";
import { Locale } from "@/lib/i18n/locale";
import { getOccasionPresets, OCCASION_PRESETS, OccasionPresetId, occasionPresetPatch } from "./occasion-presets";

const KHMER_SCRIPT_RE = /[\u1780-\u17FF]/;

const byId = (id: OccasionPresetId) => {
  const preset = OCCASION_PRESETS.find((p) => p.id === id);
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
});

describe("localized occasion presets", () => {
  test("provides Khmer copy for every occasion preset while preserving English defaults", () => {
    const enPresets = getOccasionPresets(Locale.En);
    const kmPresets = getOccasionPresets(Locale.Km);

    expect(enPresets).toHaveLength(OCCASION_PRESETS.length);
    expect(kmPresets).toHaveLength(OCCASION_PRESETS.length);

    for (let i = 0; i < OCCASION_PRESETS.length; i++) {
      const base = OCCASION_PRESETS[i]!;
      const km = kmPresets[i]!;

      expect(km.id).toBe(base.id);
      expect(km.themeId).toBe(base.themeId);
      expect(km.timeOfDay).toBe(base.timeOfDay);
      expect(KHMER_SCRIPT_RE.test(km.label), `Preset ${km.id} label should be Khmer`).toBe(true);
      expect(KHMER_SCRIPT_RE.test(km.question), `Preset ${km.id} question should be Khmer`).toBe(true);
      expect(KHMER_SCRIPT_RE.test(km.message), `Preset ${km.id} message should be Khmer`).toBe(true);
      expect(km.planStops).toHaveLength(base.planStops.length);

      for (const stop of km.planStops) {
        expect(KHMER_SCRIPT_RE.test(stop.title)).toBe(true);
        expect(KHMER_SCRIPT_RE.test(stop.description)).toBe(true);
      }
    }
  });

  test("occasionPresetPatch returns localized fields when locale is km and clones stops", () => {
    const chapters = OCCASION_PRESETS.find((p) => p.id === OccasionPresetId.ValentineChapters)!;
    const kmPatch = occasionPresetPatch(chapters, ["kitten-soft", "binder"], Locale.Km);

    expect(kmPatch.themeId).toBe("binder");
    expect(KHMER_SCRIPT_RE.test(kmPatch.question)).toBe(true);
    expect(KHMER_SCRIPT_RE.test(kmPatch.planTitle)).toBe(true);
    expect(kmPatch.planStops).toHaveLength(3);

    // Mutating the returned patch must not mutate future patches.
    kmPatch.planStops[0]!.title = "MUTATED";
    const freshKmPatch = occasionPresetPatch(chapters, ["kitten-soft", "binder"], Locale.Km);
    expect(freshKmPatch.planStops[0]!.title).not.toBe("MUTATED");
  });
});
