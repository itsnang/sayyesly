/**
 * Privacy-safe UTM attribution across in-session navigations and OIDC login redirects.
 *
 * Only `utm_source`, `utm_medium`, and `utm_campaign` are ever read or stored,
 * and every value must be a short, clean tag (no URLs, paths, emails, or free text).
 * Everything else in the query string (`next`, `code`, `state`, `slug`, `utm_term`, …)
 * is ignored so Invite slugs and PII never enter sessionStorage or analytics.
 */

import type { EnumValue } from "@/lib/enums";

export const UtmParam = {
  Source: "utm_source",
  Medium: "utm_medium",
  Campaign: "utm_campaign",
} as const;
export type UtmParam = EnumValue<typeof UtmParam>;

export const UTM_KEYS: readonly UtmParam[] = [UtmParam.Source, UtmParam.Medium, UtmParam.Campaign];

export type UtmParams = Partial<Record<UtmParam, string>>;

export type UtmStorage = Pick<Storage, "getItem" | "setItem">;

const STORAGE_KEY = "sayyesly:utm";
const SAFE_TAG = /^[a-zA-Z0-9._-]{1,64}$/;

/** Returns a clean UTM tag or null if the value looks empty, overly long, or unsafe. */
export function sanitizeUtmValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!SAFE_TAG.test(trimmed)) return null;
  return trimmed;
}

/** Picks only clean `utm_source`, `utm_medium`, and `utm_campaign` tags from a query string. */
export function extractUtmParams(search: string | URLSearchParams): UtmParams {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const out: UtmParams = {};
  for (const key of UTM_KEYS) {
    const clean = sanitizeUtmValue(params.get(key));
    if (clean !== null) out[key] = clean;
  }
  return out;
}

function defaultStorage(): UtmStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Reads stored UTM tags from sessionStorage, re-validating every key and value. */
export function readUtmParams(storage: UtmStorage | null = defaultStorage()): UtmParams {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return {};
    const out: UtmParams = {};
    for (const key of UTM_KEYS) {
      const clean = sanitizeUtmValue(parsed[key]);
      if (clean !== null) out[key] = clean;
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Captures any valid UTM tags from a query string into sessionStorage.
 * If the query carries at least one valid tag, it replaces earlier tags for this session;
 * otherwise previously captured tags are preserved across internal navigations and login redirects.
 */
export function captureUtmFromSearch(search: string, storage: UtmStorage | null = defaultStorage()): UtmParams {
  const fresh = extractUtmParams(search);
  if (Object.keys(fresh).length === 0) return readUtmParams(storage);
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Private browsing / restricted WebViews may reject writes; still return the parsed tags.
    }
  }
  return fresh;
}

/** Extracts and captures UTM tags from a relative or absolute URL without storing its path. */
export function captureUtmFromUrl(url: string, storage: UtmStorage | null = defaultStorage()): UtmParams {
  const queryStart = url.indexOf("?");
  if (queryStart === -1) return readUtmParams(storage);
  const hashStart = url.indexOf("#", queryStart);
  const search = hashStart === -1 ? url.slice(queryStart) : url.slice(queryStart, hashStart);
  return captureUtmFromSearch(search, storage);
}

/** Captures UTM tags from the current browser location (no-op on the server). */
export function captureUtmFromLocation(): UtmParams {
  if (typeof window === "undefined") return {};
  return captureUtmFromSearch(window.location.search);
}
