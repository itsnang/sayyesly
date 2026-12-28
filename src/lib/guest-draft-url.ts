// Pure URL and storage-key helpers for carrying a Guest Draft token across
// /demo, /login, WebView escape links, and /dashboard/invites/new.
// Lives in src/lib/ so the auth and invites slices never import each other.

const BASE_ORIGIN = "https://sayyesly.invalid";
const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

export const GUEST_DRAFT_QUERY_PARAM = "draft";
export const GUEST_DRAFT_STORAGE_KEY = "sayyesly:guest-draft:v1";
export const GUEST_DRAFT_MAX_ENCODED_LENGTH = 1024;
export const NEW_INVITE_PATH = "/dashboard/invites/new";

/** Whether `value` is a non-empty base64url string within the strict length cap. */
export function isPlausibleDraftToken(value: string | null | undefined): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= GUEST_DRAFT_MAX_ENCODED_LENGTH &&
    BASE64URL_RE.test(value)
  );
}

/**
 * Attaches `?draft=<token>` (or replaces an existing `draft` param) on a
 * same-site relative path, preserving other query parameters and hash fragments.
 */
export function appendDraftToPath(path: string, draft: string | null | undefined): string {
  if (!isPlausibleDraftToken(draft)) return path;
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  let url: URL;
  try {
    url = new URL(path, BASE_ORIGIN);
  } catch {
    return path;
  }
  if (url.origin !== BASE_ORIGIN) return path;
  url.searchParams.set(GUEST_DRAFT_QUERY_PARAM, draft);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Extracts a plausible `draft` query parameter from a relative path, or null. */
export function extractDraftFromPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  let url: URL;
  try {
    url = new URL(path, BASE_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== BASE_ORIGIN) return null;
  const token = url.searchParams.get(GUEST_DRAFT_QUERY_PARAM);
  return isPlausibleDraftToken(token) ? token : null;
}

/** Builds `/login?next=<nextPath>&draft=<token>` (omitting `draft` when absent or invalid). */
export function buildLoginDraftHref(draft: string | null | undefined, nextPath = NEW_INVITE_PATH): string {
  const params = new URLSearchParams();
  params.set("next", nextPath);
  if (isPlausibleDraftToken(draft)) {
    params.set(GUEST_DRAFT_QUERY_PARAM, draft);
  }
  return `/login?${params.toString()}`;
}

function defaultStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readStoredDraftToken(storage: Pick<Storage, "getItem"> | null | undefined = defaultStorage()): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(GUEST_DRAFT_STORAGE_KEY);
    return isPlausibleDraftToken(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function writeStoredDraftToken(token: string, storage: Pick<Storage, "setItem"> | null | undefined = defaultStorage()): boolean {
  if (!storage || !isPlausibleDraftToken(token)) return false;
  try {
    storage.setItem(GUEST_DRAFT_STORAGE_KEY, token);
    return true;
  } catch {
    return false;
  }
}

export function clearStoredDraftToken(storage: Pick<Storage, "removeItem"> | null | undefined = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(GUEST_DRAFT_STORAGE_KEY);
  } catch {
    // Restricted WebViews or private browsing can block storage access.
  }
}
