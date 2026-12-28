import { z } from "zod";
import { enumValues } from "@/lib/enums";
import {
  clearStoredDraftToken,
  GUEST_DRAFT_MAX_ENCODED_LENGTH,
  isPlausibleDraftToken,
  readStoredDraftToken,
  writeStoredDraftToken,
} from "@/lib/guest-draft-url";
import { Locale } from "@/lib/i18n/locale";
import { currentThemeId } from "@/lib/theme-ids";
import type { InviteFormValues } from "../schemas";
import { OCCASION_PRESETS, OccasionPresetId, occasionPresetPatch } from "./occasion-presets";

export const GUEST_DRAFT_VERSION = 1;
export const GUEST_DRAFT_MAX_BYTES = 768;
export const GUEST_DRAFT_MAX_NAME = 60;
export const GUEST_DRAFT_MAX_QUESTION = 140;

const KNOWN_THEME_IDS = new Set([
  "kitten-soft",
  "love-notes",
  "valentine-kitten",
  "envelope",
  "binder",
  "kitten-night",
  "christmas-cat",
]);

const themeIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .transform(currentThemeId)
  .refine((id) => KNOWN_THEME_IDS.has(id), "Unknown Theme");

const presetIdSchema = z.enum(enumValues(OccasionPresetId));

const guestDraftSchema = z
  .object({
    themeId: themeIdSchema,
    recipientName: z.string().trim().max(GUEST_DRAFT_MAX_NAME).optional(),
    question: z.string().trim().max(GUEST_DRAFT_MAX_QUESTION).optional(),
    presetId: presetIdSchema.optional(),
  })
  .strict();

const wireDraftSchema = z
  .object({
    v: z.literal(GUEST_DRAFT_VERSION),
    t: themeIdSchema,
    n: z.string().trim().min(1).max(GUEST_DRAFT_MAX_NAME).optional(),
    q: z.string().trim().min(1).max(GUEST_DRAFT_MAX_QUESTION).optional(),
    p: presetIdSchema.optional(),
  })
  .strict();

export type GuestDraft = {
  themeId: string;
  recipientName?: string;
  question?: string;
  presetId?: OccasionPresetId;
};

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(encoded: string): Uint8Array | null {
  const paddedLength = encoded.length + ((4 - (encoded.length % 4)) % 4);
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/").padEnd(paddedLength, "=");
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function normalizeDraft(input: GuestDraft): GuestDraft | null {
  const parsed = guestDraftSchema.safeParse(input);
  if (!parsed.success) return null;
  const { themeId, recipientName, question, presetId } = parsed.data;
  return {
    themeId,
    ...(recipientName ? { recipientName } : {}),
    ...(question ? { question } : {}),
    ...(presetId ? { presetId } : {}),
  };
}

/**
 * Encodes a Guest Draft into a compact, URL-safe base64url token.
 * Returns null if schema validation fails or the payload exceeds strict size caps.
 */
export function encodeGuestDraft(draft: GuestDraft): string | null {
  const normalized = normalizeDraft(draft);
  if (!normalized) return null;

  const wire = {
    v: GUEST_DRAFT_VERSION,
    t: normalized.themeId,
    ...(normalized.recipientName ? { n: normalized.recipientName } : {}),
    ...(normalized.question ? { q: normalized.question } : {}),
    ...(normalized.presetId ? { p: normalized.presetId } : {}),
  };

  const bytes = new TextEncoder().encode(JSON.stringify(wire));
  if (bytes.byteLength > GUEST_DRAFT_MAX_BYTES) return null;

  const encoded = bytesToBase64Url(bytes);
  if (encoded.length > GUEST_DRAFT_MAX_ENCODED_LENGTH) return null;
  return encoded;
}

/**
 * Decodes and strictly validates a Guest Draft token from a URL query param or storage.
 * Returns null for malformed, tampered, unknown-schema, or oversized inputs.
 */
export function decodeGuestDraft(encoded: string | null | undefined): GuestDraft | null {
  if (!isPlausibleDraftToken(encoded)) return null;

  const bytes = base64UrlToBytes(encoded);
  if (!bytes || bytes.byteLength === 0 || bytes.byteLength > GUEST_DRAFT_MAX_BYTES) return null;

  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return null;
  }

  const parsed = wireDraftSchema.safeParse(raw);
  if (!parsed.success) return null;

  const { t, n, q, p } = parsed.data;
  return {
    themeId: t,
    ...(n ? { recipientName: n } : {}),
    ...(q ? { question: q } : {}),
    ...(p ? { presetId: p } : {}),
  };
}

/** Encodes `draft` and saves it to `localStorage`; returns the encoded token or null. */
export function saveGuestDraft(draft: GuestDraft, storage?: Pick<Storage, "setItem"> | null): string | null {
  const encoded = encodeGuestDraft(draft);
  if (!encoded) return null;
  writeStoredDraftToken(encoded, storage);
  return encoded;
}

/** Reads and decodes a Guest Draft from `localStorage`, or null when absent/invalid. */
export function loadGuestDraft(storage?: Pick<Storage, "getItem"> | null): GuestDraft | null {
  const token = readStoredDraftToken(storage);
  return decodeGuestDraft(token);
}

/** Clears any temporary Guest Draft stored in `localStorage`. */
export function clearGuestDraft(storage?: Pick<Storage, "removeItem"> | null): void {
  clearStoredDraftToken(storage);
}

/**
 * Applies a Guest Draft onto initial Invite form defaults:
 * 1. If the draft references an Occasion Preset, prefills its Plan/Stops/note/question.
 * 2. Explicit draft fields (Theme when offered, Recipient name, customized question) win on top.
 */
export function applyGuestDraftToForm(
  base: InviteFormValues,
  draft: GuestDraft,
  availableThemeIds?: readonly string[],
  locale: Locale = Locale.En,
): InviteFormValues {
  let next: InviteFormValues = { ...base };

  if (draft.presetId) {
    const preset = OCCASION_PRESETS.find((p) => p.id === draft.presetId);
    if (preset) {
      const patch = occasionPresetPatch(preset, availableThemeIds ?? [draft.themeId], locale);
      next = {
        ...next,
        question: patch.question,
        message: patch.message,
        timeOfDay: patch.timeOfDay,
        planPlace: patch.planPlace,
        planActivity: patch.planActivity,
        planDressCode: patch.planDressCode,
        planNotes: patch.planNotes,
        planTitle: patch.planTitle,
        planStops: patch.planStops,
        ...(patch.themeId ? { themeId: patch.themeId } : {}),
      };
    }
  }

  const canUseDraftTheme = !availableThemeIds || availableThemeIds.includes(draft.themeId);
  const trimmedName = draft.recipientName?.trim();
  const trimmedQuestion = draft.question?.trim();
  return {
    ...next,
    themeId: canUseDraftTheme ? draft.themeId : base.themeId,
    ...(trimmedName ? { recipientName: trimmedName } : {}),
    ...(trimmedQuestion ? { question: trimmedQuestion } : {}),
  };
}
