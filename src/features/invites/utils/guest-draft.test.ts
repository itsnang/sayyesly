import { describe, expect, test } from "bun:test";
import { TimeOfDay } from "@/lib/enums";
import { GUEST_DRAFT_MAX_ENCODED_LENGTH, GUEST_DRAFT_STORAGE_KEY } from "@/lib/guest-draft-url";
import {
  applyGuestDraftToForm,
  clearGuestDraft,
  decodeGuestDraft,
  encodeGuestDraft,
  GUEST_DRAFT_MAX_BYTES,
  loadGuestDraft,
  saveGuestDraft,
  type GuestDraft,
} from "./guest-draft";
import { blankInviteForm } from "./invite-content";
import { OccasionPresetId } from "./occasion-presets";

function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

function toBase64Url(json: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(json));
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

describe("encodeGuestDraft and decodeGuestDraft", () => {
  test("round-trips a full draft with recipient name, question, theme, and preset", () => {
    const draft: GuestDraft = {
      themeId: "valentine-kitten",
      recipientName: "Maly",
      question: "will you be my *valentine*?",
      presetId: OccasionPresetId.ValentineKitten,
    };
    const encoded = encodeGuestDraft(draft);
    expect(encoded).not.toBeNull();
    expect(encoded!.length).toBeLessThanOrEqual(GUEST_DRAFT_MAX_ENCODED_LENGTH);
    expect(decodeGuestDraft(encoded)).toEqual(draft);
  });

  test("round-trips a sweet-file draft with the Patisserie / Café Date preset", () => {
    const draft: GuestDraft = {
      themeId: "sweet-file",
      recipientName: "Maly",
      question: "spend a slow *patisserie* afternoon with me?",
      presetId: OccasionPresetId.PatisserieDate,
    };
    const encoded = encodeGuestDraft(draft);
    expect(encoded).not.toBeNull();
    expect(encoded!.length).toBeLessThanOrEqual(GUEST_DRAFT_MAX_ENCODED_LENGTH);
    expect(decodeGuestDraft(encoded)).toEqual(draft);
  });

  test("round-trips Khmer Unicode text and emojis without corruption", () => {
    const draft: GuestDraft = {
      themeId: "love-notes",
      recipientName: "ម៉ាលី 💌",
      question: "តើអ្នកចង់ទៅញ៉ាំអាហារពេលល្ងាចជាមួយខ្ញុំទេ?",
      presetId: OccasionPresetId.Valentine,
    };
    const encoded = encodeGuestDraft(draft);
    expect(encoded).not.toBeNull();
    expect(decodeGuestDraft(encoded)).toEqual(draft);
  });

  test("trims whitespace, omits blank optional fields, and normalizes renamed Theme IDs", () => {
    const encoded = encodeGuestDraft({
      themeId: "love-letter",
      recipientName: "  Dara  ",
      question: "   ",
    });
    expect(encoded).not.toBeNull();
    expect(decodeGuestDraft(encoded)).toEqual({
      themeId: "envelope",
      recipientName: "Dara",
    });
  });

  test("rejects unknown themes, unknown presets, and over-length fields on encode", () => {
    expect(encodeGuestDraft({ themeId: "nonexistent-theme" })).toBeNull();
    expect(
      encodeGuestDraft({
        themeId: "love-notes",
        recipientName: "a".repeat(61),
      }),
    ).toBeNull();
    expect(
      encodeGuestDraft({
        themeId: "love-notes",
        question: "q".repeat(141),
      }),
    ).toBeNull();
    expect(
      encodeGuestDraft({
        themeId: "love-notes",
        presetId: "not-a-preset" as OccasionPresetId,
      }),
    ).toBeNull();
  });

  test("rejects malformed, tampered, wrong-version, unknown-key, and oversized payloads on decode", () => {
    expect(decodeGuestDraft(null)).toBeNull();
    expect(decodeGuestDraft(undefined)).toBeNull();
    expect(decodeGuestDraft("")).toBeNull();
    expect(decodeGuestDraft("!!!not-base64!!!")).toBeNull();
    expect(decodeGuestDraft("a".repeat(GUEST_DRAFT_MAX_ENCODED_LENGTH + 1))).toBeNull();

    // Valid base64url, invalid JSON
    expect(decodeGuestDraft("bm90LWpzb24")).toBeNull();
    // Non-object JSON
    expect(decodeGuestDraft(toBase64Url(["love-notes"]))).toBeNull();
    // Wrong version
    expect(decodeGuestDraft(toBase64Url({ v: 2, t: "love-notes" }))).toBeNull();
    // Extra / unexpected properties
    expect(decodeGuestDraft(toBase64Url({ v: 1, t: "love-notes", extra: "nope" }))).toBeNull();
    // Unknown theme id
    expect(decodeGuestDraft(toBase64Url({ v: 1, t: "unknown-theme" }))).toBeNull();
    // Oversized decoded JSON bytes (> GUEST_DRAFT_MAX_BYTES)
    const oversized = toBase64Url({ v: 1, t: "love-notes", q: "x".repeat(GUEST_DRAFT_MAX_BYTES) });
    expect(decodeGuestDraft(oversized)).toBeNull();
  });
});

describe("Guest Draft localStorage helpers", () => {
  test("saves, loads, and clears a Guest Draft cleanly", () => {
    const store = memoryStorage();
    const draft: GuestDraft = {
      themeId: "binder",
      recipientName: "Sokha",
      question: "spend *valentine's* day with me?",
      presetId: OccasionPresetId.ValentineChapters,
    };

    const token = saveGuestDraft(draft, store);
    expect(token).not.toBeNull();
    expect(store.getItem(GUEST_DRAFT_STORAGE_KEY)).toBe(token);
    expect(loadGuestDraft(store)).toEqual(draft);

    clearGuestDraft(store);
    expect(loadGuestDraft(store)).toBeNull();
  });

  test("returns null for corrupt stored values", () => {
    const store = memoryStorage({ [GUEST_DRAFT_STORAGE_KEY]: toBase64Url({ v: 99, t: "nope" }) });
    expect(loadGuestDraft(store)).toBeNull();
  });
});

describe("applyGuestDraftToForm", () => {
  test("hydrates preset fields and lets explicit draft edits override preset defaults", () => {
    const base = blankInviteForm("kitten-soft");
    const hydrated = applyGuestDraftToForm(
      base,
      {
        themeId: "valentine-kitten",
        recipientName: "Maly",
        question: "dinner by the river on Friday?",
        presetId: OccasionPresetId.Valentine,
      },
      ["kitten-soft", "love-notes", "valentine-kitten", "envelope", "binder"],
    );

    expect(hydrated.themeId).toBe("valentine-kitten");
    expect(hydrated.recipientName).toBe("Maly");
    expect(hydrated.question).toBe("dinner by the river on Friday?");
    // Came from the Valentine preset
    expect(hydrated.timeOfDay).toBe(TimeOfDay.Evening);
    expect(hydrated.planPlace).toBe("a candlelit dinner spot");
    expect(hydrated.planActivity).toBe("dinner, dessert & a slow walk after");
  });

  test("hydrates multi-stop preset and falls back to base theme when draft theme is unavailable", () => {
    const base = blankInviteForm("kitten-soft");
    const hydrated = applyGuestDraftToForm(
      base,
      {
        themeId: "binder",
        recipientName: "Vanna",
        presetId: OccasionPresetId.ValentineChapters,
      },
      ["kitten-soft", "love-notes"],
    );

    expect(hydrated.themeId).toBe("kitten-soft");
    expect(hydrated.recipientName).toBe("Vanna");
    expect(hydrated.question).toBe("spend *valentine's* day with me?");
    expect(hydrated.planTitle).toBe("Our Valentine's Day");
    expect(hydrated.planStops).toHaveLength(3);
  });

  test("hydrates the Patisserie / Café Date multi-stop preset targeting sweet-file", () => {
    const base = blankInviteForm("kitten-soft");
    const hydrated = applyGuestDraftToForm(
      base,
      {
        themeId: "sweet-file",
        recipientName: "Sora",
        presetId: OccasionPresetId.PatisserieDate,
      },
      ["kitten-soft", "sweet-file"],
    );

    expect(hydrated.themeId).toBe("sweet-file");
    expect(hydrated.recipientName).toBe("Sora");
    expect(hydrated.planTitle).toBe("Patisserie Date");
    expect(hydrated.planStops).toHaveLength(3);
    expect(hydrated.planStops[0]!.photos[0]!.url).toBe("/themes/sweet-file/pastry-box.png");
  });
});
