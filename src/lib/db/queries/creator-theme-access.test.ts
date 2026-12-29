import { describe, expect, mock, test } from "bun:test";
import { BundleId } from "@/lib/bundles";
import { isThemeOffered, isThemeUsable } from "@/lib/theme-access";

mock.module("server-only", () => ({}));

const { buildThemeAccess } = await import("./creator-theme-access");

const loveNotes = { id: "love-notes", isActive: true, priceCents: 99 };
const valentineKitten = { id: "valentine-kitten", isActive: true, priceCents: 99 };
const sweetFile = { id: "sweet-file", isActive: true, priceCents: 99 };
const envelope = { id: "envelope", isActive: true, priceCents: 99 };
const binder = { id: "binder", isActive: true, priceCents: 99 };
const kittenNight = { id: "kitten-night", isActive: false, priceCents: 99 };
const christmasCat = { id: "christmas-cat", isActive: false, priceCents: 99 };

describe("buildThemeAccess", () => {
  test("a paid Valentine's Trio Bundle unlocks love-notes, valentine-kitten, and binder without unlocking envelope or sweet-file", () => {
    const access = buildThemeAccess([{ themeId: null, bundleId: BundleId.ValentineTrio }], null);

    expect(access.tester).toBe(false);
    expect(isThemeUsable(loveNotes, access)).toBe(true);
    expect(isThemeUsable(valentineKitten, access)).toBe(true);
    expect(isThemeUsable(binder, access)).toBe(true);
    expect(isThemeUsable(envelope, access)).toBe(false);
    expect(isThemeUsable(sweetFile, access)).toBe(false);
  });

  test("a paid All-Themes Pass Bundle unlocks all five published paid themes", () => {
    const access = buildThemeAccess([{ themeId: null, bundleId: BundleId.AllThemes }], null);

    expect(isThemeUsable(loveNotes, access)).toBe(true);
    expect(isThemeUsable(valentineKitten, access)).toBe(true);
    expect(isThemeUsable(sweetFile, access)).toBe(true);
    expect(isThemeUsable(envelope, access)).toBe(true);
    expect(isThemeUsable(binder, access)).toBe(true);
  });

  test("combines direct purchases and bundles, and keeps hidden themes usable and offered when owned", () => {
    const access = buildThemeAccess(
      [
        { themeId: "kitten-night", bundleId: null },
        { themeId: null, bundleId: BundleId.ValentineTrio },
      ],
      null,
    );

    expect(isThemeUsable(kittenNight, access)).toBe(true);
    expect(isThemeOffered(kittenNight, access)).toBe(true);
    expect(isThemeUsable(christmasCat, access)).toBe(false);
    expect(isThemeOffered(christmasCat, access)).toBe(false);
    expect(isThemeUsable(binder, access)).toBe(true);
  });

  test("marks a Creator with testerSince as a Tester", () => {
    const access = buildThemeAccess([], new Date("2026-01-01T00:00:00Z"));
    expect(access.tester).toBe(true);
    expect(isThemeUsable(envelope, access)).toBe(true);
    expect(isThemeUsable(kittenNight, access)).toBe(false);
  });
});
