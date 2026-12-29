import { describe, expect, test } from "bun:test";
import {
  BUNDLES,
  BundleId,
  bundleThemeIds,
  expandOwnedThemes,
  getBundle,
  isBundleActive,
  isBundleFullyOwned,
  isBundleId,
  isBundleUsable,
  listActiveBundles,
  remainingBundleThemes,
} from "./bundles";
import type { ThemeAccess } from "./theme-access";

const creator: ThemeAccess = { owned: new Set(), tester: false };
const owns = (...ids: string[]): ThemeAccess => ({ owned: new Set(ids), tester: false });
const tester: ThemeAccess = { owned: new Set(), tester: true };

describe("bundle catalog", () => {
  test("defines Valentine's Trio ($1.49) and All-Themes Pass ($2.49) with exact member themes", () => {
    expect(BUNDLES.map((b) => b.id)).toEqual([BundleId.ValentineTrio, BundleId.AllThemes]);

    const trio = getBundle(BundleId.ValentineTrio);
    expect(trio).not.toBeNull();
    expect(trio?.priceCents).toBe(149);
    expect(trio?.themeIds).toEqual(["love-notes", "valentine-kitten", "binder"]);
    expect(trio?.window).toEqual({
      startMonth: 2,
      startDay: 1,
      endMonth: 2,
      endDay: 14,
      timeZone: "Asia/Phnom_Penh",
    });

    const all = getBundle(BundleId.AllThemes);
    expect(all).not.toBeNull();
    expect(all?.priceCents).toBe(249);
    expect(all?.themeIds).toEqual(["love-notes", "valentine-kitten", "sweet-file", "envelope", "binder"]);
    expect(all?.window).toBeNull();
  });

  test("rejects unknown bundle ids safely", () => {
    expect(isBundleId("valentine-trio")).toBe(true);
    expect(isBundleId("all-themes")).toBe(true);
    expect(isBundleId("unknown-pack")).toBe(false);
    expect(getBundle("unknown-pack")).toBeNull();
    expect(bundleThemeIds("unknown-pack")).toEqual([]);
  });
});

describe("isBundleActive (Asia/Phnom_Penh ICT seasonal window)", () => {
  const trio = getBundle(BundleId.ValentineTrio)!;
  const all = getBundle(BundleId.AllThemes)!;

  test("valentine-trio is active strictly from Feb 1 00:00:00 ICT through Feb 14 23:59:59 ICT", () => {
    // Jan 31 23:59:59.999 ICT = Jan 31 16:59:59.999 UTC -> inactive
    expect(isBundleActive(trio, new Date("2026-01-31T16:59:59.999Z"))).toBe(false);
    // Feb 1 00:00:00.000 ICT = Jan 31 17:00:00.000 UTC -> active
    expect(isBundleActive(trio, new Date("2026-01-31T17:00:00.000Z"))).toBe(true);
    // Mid-window: Feb 10 12:00 ICT
    expect(isBundleActive(trio, new Date("2026-02-10T05:00:00.000Z"))).toBe(true);
    // Feb 14 23:59:59.999 ICT = Feb 14 16:59:59.999 UTC -> active
    expect(isBundleActive(trio, new Date("2026-02-14T16:59:59.999Z"))).toBe(true);
    // Feb 15 00:00:00.000 ICT = Feb 14 17:00:00.000 UTC -> inactive
    expect(isBundleActive(trio, new Date("2026-02-14T17:00:00.000Z"))).toBe(false);
  });

  test("all-themes is active year-round", () => {
    expect(isBundleActive(all, new Date("2026-01-15T00:00:00.000Z"))).toBe(true);
    expect(isBundleActive(all, new Date("2026-02-14T12:00:00.000Z"))).toBe(true);
    expect(isBundleActive(all, new Date("2026-08-20T00:00:00.000Z"))).toBe(true);
  });

  test("listActiveBundles hides seasonal bundles outside their window", () => {
    expect(listActiveBundles(new Date("2026-02-14T05:00:00.000Z")).map((b) => b.id)).toEqual([
      BundleId.ValentineTrio,
      BundleId.AllThemes,
    ]);
    expect(listActiveBundles(new Date("2026-02-14T17:00:00.000Z")).map((b) => b.id)).toEqual([BundleId.AllThemes]);
  });
});

describe("expandOwnedThemes", () => {
  test("merges direct theme purchases and bundle purchases into one owned set", () => {
    const owned = expandOwnedThemes([
      { themeId: "envelope", bundleId: null },
      { themeId: null, bundleId: BundleId.ValentineTrio },
    ]);
    expect([...owned].sort()).toEqual(["binder", "envelope", "love-notes", "valentine-kitten"]);
  });

  test("expands all-themes into all five published paid themes", () => {
    const owned = expandOwnedThemes([{ themeId: null, bundleId: BundleId.AllThemes }]);
    expect([...owned].sort()).toEqual(["binder", "envelope", "love-notes", "sweet-file", "valentine-kitten"]);
  });

  test("preserves hidden themes bought individually and ignores unknown bundle ids", () => {
    const owned = expandOwnedThemes([
      { themeId: "kitten-night", bundleId: null },
      { themeId: "christmas-cat", bundleId: null },
      { themeId: null, bundleId: "retired-bundle" },
      { themeId: null, bundleId: null },
    ]);
    expect([...owned].sort()).toEqual(["christmas-cat", "kitten-night"]);
  });
});

describe("bundle ownership helpers", () => {
  const trio = getBundle(BundleId.ValentineTrio)!;
  const all = getBundle(BundleId.AllThemes)!;

  test("isBundleFullyOwned is true only when every member theme is owned", () => {
    expect(isBundleFullyOwned(trio, new Set())).toBe(false);
    expect(isBundleFullyOwned(trio, new Set(["love-notes", "valentine-kitten"]))).toBe(false);
    expect(isBundleFullyOwned(trio, new Set(["love-notes", "valentine-kitten", "binder"]))).toBe(true);
    expect(isBundleFullyOwned(all, new Set(["love-notes", "valentine-kitten", "binder"]))).toBe(false);
    expect(isBundleFullyOwned(all, new Set(["love-notes", "valentine-kitten", "envelope", "binder"]))).toBe(false);
    expect(
      isBundleFullyOwned(all, new Set(["love-notes", "valentine-kitten", "sweet-file", "envelope", "binder"])),
    ).toBe(true);
  });

  test("isBundleUsable is true for Testers and Creators who already own all included themes", () => {
    expect(isBundleUsable(trio, creator)).toBe(false);
    expect(isBundleUsable(trio, owns("love-notes", "binder"))).toBe(false);
    expect(isBundleUsable(trio, owns("love-notes", "valentine-kitten", "binder"))).toBe(true);
    expect(isBundleUsable(trio, tester)).toBe(true);
  });

  test("remainingBundleThemes lists only the themes not yet owned", () => {
    expect(remainingBundleThemes(trio, new Set(["love-notes"]))).toEqual(["valentine-kitten", "binder"]);
    expect(remainingBundleThemes(all, new Set(["love-notes", "valentine-kitten", "envelope", "binder"]))).toEqual([
      "sweet-file",
    ]);
    expect(
      remainingBundleThemes(all, new Set(["love-notes", "valentine-kitten", "sweet-file", "envelope", "binder"])),
    ).toEqual([]);
  });
});
