import { describe, expect, test } from "bun:test";
import { OCCASION_PRESETS, OccasionPresetId, getOccasionPresets, occasionPresetPatch } from "@/features/invites/utils/occasion-presets";
import { DICTIONARY, getDictionary } from "./dictionary";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_MAX_AGE_SECONDS,
  LOCALE_COOKIE_NAME,
  LOCALES,
  Locale,
  buildLocaleCookieString,
  isLocale,
  parseLocale,
  parseLocaleFromCookieHeader,
} from "./locale";

const KHMER_SCRIPT_RE = /[\u1780-\u17FF]/;

function collectLeafPaths(value: unknown, prefix = ""): Array<{ path: string; value: string }> {
  if (typeof value === "string") {
    return [{ path: prefix, value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectLeafPaths(item, `${prefix}[${index}]`));
  }
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      collectLeafPaths(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  throw new Error(`Unexpected non-string dictionary value at ${prefix}`);
}

describe("i18n locale parsing and cookie helpers", () => {
  test("exports expected locale constants", () => {
    expect(DEFAULT_LOCALE).toBe(Locale.En);
    expect(LOCALES).toEqual(["en", "km"]);
    expect(LOCALE_COOKIE_NAME).toBe("sayyesly_locale");
  });

  test("parseLocale accepts en, km, regional variants, and safely falls back to en", () => {
    expect(parseLocale("en")).toBe(Locale.En);
    expect(parseLocale("EN")).toBe(Locale.En);
    expect(parseLocale("en-US")).toBe(Locale.En);
    expect(parseLocale("km")).toBe(Locale.Km);
    expect(parseLocale("KM")).toBe(Locale.Km);
    expect(parseLocale(" km ")).toBe(Locale.Km);
    expect(parseLocale("km-KH")).toBe(Locale.Km);
    expect(parseLocale("km_KH")).toBe(Locale.Km);

    expect(parseLocale(undefined)).toBe(Locale.En);
    expect(parseLocale(null)).toBe(Locale.En);
    expect(parseLocale("")).toBe(Locale.En);
    expect(parseLocale("   ")).toBe(Locale.En);
    expect(parseLocale("fr")).toBe(Locale.En);
    expect(parseLocale("kh")).toBe(Locale.En);
    expect(parseLocale("km2")).toBe(Locale.En);
  });

  test("isLocale only accepts supported locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("km")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(null)).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  test("parseLocaleFromCookieHeader extracts sayyesly_locale accurately", () => {
    expect(parseLocaleFromCookieHeader("sayyesly_locale=km")).toBe(Locale.Km);
    expect(parseLocaleFromCookieHeader("foo=1; sayyesly_locale=km; bar=2")).toBe(Locale.Km);
    expect(parseLocaleFromCookieHeader("foo=1; sayyesly_locale=km-KH")).toBe(Locale.Km);
    expect(parseLocaleFromCookieHeader("sayyesly_locale=%6B%6D")).toBe(Locale.Km);
    expect(parseLocaleFromCookieHeader("other_sayyesly_locale=km")).toBe(Locale.En);
    expect(parseLocaleFromCookieHeader("sayyesly_locale=en")).toBe(Locale.En);
    expect(parseLocaleFromCookieHeader("sayyesly_locale=invalid")).toBe(Locale.En);
    expect(parseLocaleFromCookieHeader("malformed_cookie_without_equals")).toBe(Locale.En);
    expect(parseLocaleFromCookieHeader("")).toBe(Locale.En);
    expect(parseLocaleFromCookieHeader(null)).toBe(Locale.En);
    expect(parseLocaleFromCookieHeader(undefined)).toBe(Locale.En);
  });

  test("buildLocaleCookieString formats a persistent SameSite=Lax root cookie", () => {
    expect(buildLocaleCookieString(Locale.Km)).toBe(
      `sayyesly_locale=km; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`,
    );
    expect(buildLocaleCookieString(Locale.En, { secure: true })).toBe(
      `sayyesly_locale=en; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax; Secure`,
    );
  });
});

describe("i18n dictionary parity and Khmer coverage", () => {
  test("has 100% structural key and array-length parity between en and km", () => {
    const enLeaves = collectLeafPaths(DICTIONARY.en);
    const kmLeaves = collectLeafPaths(DICTIONARY.km);

    expect(enLeaves.length).toBeGreaterThan(80);
    expect(kmLeaves.map((entry) => entry.path)).toEqual(enLeaves.map((entry) => entry.path));
  });

  test("contains non-empty strings for both locales and Khmer script in km copy", () => {
    const enLeaves = collectLeafPaths(DICTIONARY.en);
    const kmLeaves = collectLeafPaths(DICTIONARY.km);

    for (const entry of enLeaves) {
      expect(entry.value.trim().length, `Empty en string at ${entry.path}`).toBeGreaterThan(0);
    }

    for (const entry of kmLeaves) {
      expect(entry.value.trim().length, `Empty km string at ${entry.path}`).toBeGreaterThan(0);
      expect(KHMER_SCRIPT_RE.test(entry.value), `Missing Khmer script at km.${entry.path}: "${entry.value}"`).toBe(true);
    }
  });

  test("exposes all required public funnel and Wave 2 Ticket 06 sections", () => {
    const en = getDictionary(Locale.En);
    const km = getDictionary(Locale.Km);

    expect(en).toBe(DICTIONARY.en);
    expect(km).toBe(DICTIONARY.km);

    const requiredSections = [
      "nav",
      "hero",
      "howItGoes",
      "themesBoard",
      "faq",
      "pricing",
      "valentine",
      "checkout",
      "guarantee",
      "geoNotice",
      "demo",
      "occasionPresets",
    ] as const;

    for (const section of requiredSections) {
      expect(en[section]).toBeDefined();
      expect(km[section]).toBeDefined();
    }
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
