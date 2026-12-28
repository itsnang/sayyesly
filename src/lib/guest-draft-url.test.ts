import { describe, expect, test } from "bun:test";
import {
  appendDraftToPath,
  buildLoginDraftHref,
  clearStoredDraftToken,
  extractDraftFromPath,
  GUEST_DRAFT_MAX_ENCODED_LENGTH,
  GUEST_DRAFT_QUERY_PARAM,
  GUEST_DRAFT_STORAGE_KEY,
  isPlausibleDraftToken,
  readStoredDraftToken,
  writeStoredDraftToken,
} from "./guest-draft-url";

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

describe("isPlausibleDraftToken", () => {
  test("accepts base64url tokens within the length cap", () => {
    expect(isPlausibleDraftToken("eyJ2IjoxLCJ0IjoibG92ZS1ub3RlcyJ9")).toBe(true);
    expect(isPlausibleDraftToken("aB09_-")).toBe(true);
    expect(isPlausibleDraftToken("a".repeat(GUEST_DRAFT_MAX_ENCODED_LENGTH))).toBe(true);
  });

  test("rejects empty, oversized, or non-base64url values", () => {
    expect(isPlausibleDraftToken(null)).toBe(false);
    expect(isPlausibleDraftToken(undefined)).toBe(false);
    expect(isPlausibleDraftToken("")).toBe(false);
    expect(isPlausibleDraftToken("a".repeat(GUEST_DRAFT_MAX_ENCODED_LENGTH + 1))).toBe(false);
    expect(isPlausibleDraftToken("abc+def/ghi=")).toBe(false);
    expect(isPlausibleDraftToken("abc def")).toBe(false);
    expect(isPlausibleDraftToken("abc&next=/evil")).toBe(false);
  });
});

describe("appendDraftToPath and extractDraftFromPath", () => {
  const token = "eyJ2IjoxLCJ0IjoibG92ZS1ub3RlcyJ9";

  test("appends draft to bare paths and paths with existing query params", () => {
    expect(appendDraftToPath("/dashboard/invites/new", token)).toBe(
      `/dashboard/invites/new?${GUEST_DRAFT_QUERY_PARAM}=${token}`,
    );
    expect(appendDraftToPath("/dashboard/invites/new?theme=love-notes", token)).toBe(
      `/dashboard/invites/new?theme=love-notes&${GUEST_DRAFT_QUERY_PARAM}=${token}`,
    );
  });

  test("replaces an existing draft param without duplicating it", () => {
    expect(appendDraftToPath("/dashboard/invites/new?draft=oldToken&theme=binder", token)).toBe(
      `/dashboard/invites/new?draft=${token}&theme=binder`,
    );
  });

  test("preserves hash fragments and ignores invalid tokens", () => {
    expect(appendDraftToPath("/dashboard/invites/new#plan", token)).toBe(
      `/dashboard/invites/new?draft=${token}#plan`,
    );
    expect(appendDraftToPath("/dashboard/invites/new", null)).toBe("/dashboard/invites/new");
    expect(appendDraftToPath("/dashboard/invites/new", "bad token!")).toBe("/dashboard/invites/new");
  });

  test("extracts a valid draft token from a relative path", () => {
    expect(extractDraftFromPath(`/dashboard/invites/new?draft=${token}`)).toBe(token);
    expect(extractDraftFromPath(`/dashboard/invites/new?theme=binder&draft=${token}`)).toBe(token);
    expect(extractDraftFromPath("/dashboard/invites/new?theme=binder")).toBeNull();
    expect(extractDraftFromPath("/dashboard/invites/new?draft=not+valid!")).toBeNull();
    expect(extractDraftFromPath(null)).toBeNull();
  });
});

describe("buildLoginDraftHref", () => {
  const token = "eyJ2IjoxLCJ0IjoibG92ZS1ub3RlcyJ9";

  test("builds a /login URL carrying both next and draft", () => {
    expect(buildLoginDraftHref(token)).toBe(`/login?next=%2Fdashboard%2Finvites%2Fnew&draft=${token}`);
    expect(buildLoginDraftHref(token, "/dashboard/new")).toBe(`/login?next=%2Fdashboard%2Fnew&draft=${token}`);
  });

  test("omits draft when missing or invalid", () => {
    expect(buildLoginDraftHref(null)).toBe("/login?next=%2Fdashboard%2Finvites%2Fnew");
    expect(buildLoginDraftHref("bad token")).toBe("/login?next=%2Fdashboard%2Finvites%2Fnew");
  });
});

describe("stored draft token helpers", () => {
  const token = "eyJ2IjoxLCJ0IjoibG92ZS1ub3RlcyJ9";

  test("writes, reads, and clears the raw draft token in storage", () => {
    const store = memoryStorage();
    expect(writeStoredDraftToken(token, store)).toBe(true);
    expect(store.getItem(GUEST_DRAFT_STORAGE_KEY)).toBe(token);
    expect(readStoredDraftToken(store)).toBe(token);

    clearStoredDraftToken(store);
    expect(readStoredDraftToken(store)).toBeNull();
  });

  test("rejects corrupt tokens and degrades cleanly when storage throws", () => {
    const store = memoryStorage({ [GUEST_DRAFT_STORAGE_KEY]: "not valid!" });
    expect(readStoredDraftToken(store)).toBeNull();

    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(readStoredDraftToken(broken)).toBeNull();
    expect(writeStoredDraftToken(token, broken)).toBe(false);
    expect(() => clearStoredDraftToken(broken)).not.toThrow();
  });
});
