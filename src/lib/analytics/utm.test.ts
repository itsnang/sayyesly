import { describe, expect, test } from "bun:test";
import { captureUtmFromSearch, captureUtmFromUrl, extractUtmParams, readUtmParams, type UtmStorage } from "./utm";

function memoryStorage(initial: Record<string, string> = {}): UtmStorage {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

const throwingStorage: UtmStorage = {
  getItem: () => {
    throw new Error("SecurityError");
  },
  setItem: () => {
    throw new Error("QuotaExceededError");
  },
};

describe("extractUtmParams", () => {
  test("extracts clean utm_source, utm_medium, and utm_campaign", () => {
    expect(extractUtmParams("?utm_source=tiktok&utm_medium=bio-link&utm_campaign=christmas_2026.v1")).toEqual({
      utm_source: "tiktok",
      utm_medium: "bio-link",
      utm_campaign: "christmas_2026.v1",
    });
  });

  test("strips unknown query parameters including utm_term, utm_content, next, and OAuth params", () => {
    expect(
      extractUtmParams(
        "?utm_source=recipient_invite&utm_term=dinner&utm_content=secret&next=%2Finvite%2FM8rqKCdVS6&code=abc&state=xyz&fbclid=123",
      ),
    ).toEqual({
      utm_source: "recipient_invite",
    });
  });

  test("drops unsafe or PII-like values such as Invite paths, URLs, emails, sentences, and overly long tags", () => {
    expect(
      extractUtmParams(
        "?utm_source=/invite/M8rqKCdVS6&utm_medium=https://sayyesly.site/i/abc&utm_campaign=alice@example.com",
      ),
    ).toEqual({});
    expect(extractUtmParams("?utm_source=will%20you%20go%20out%20with%20me%3F")).toEqual({});
    expect(extractUtmParams(`?utm_campaign=${"a".repeat(65)}`)).toEqual({});
    expect(extractUtmParams("?utm_source=%20%20")).toEqual({});
  });
});

describe("UTM session storage handoff", () => {
  test("stores clean UTMs and preserves them across navigations without UTMs", () => {
    const storage = memoryStorage();
    expect(captureUtmFromSearch("?utm_source=tiktok&utm_campaign=xmas", storage)).toEqual({
      utm_source: "tiktok",
      utm_campaign: "xmas",
    });
    // Navigating to /login?next=/dashboard/invites/new has no UTMs; earlier UTMs stay intact.
    expect(captureUtmFromSearch("?next=%2Fdashboard%2Finvites%2Fnew", storage)).toEqual({
      utm_source: "tiktok",
      utm_campaign: "xmas",
    });
    expect(readUtmParams(storage)).toEqual({
      utm_source: "tiktok",
      utm_campaign: "xmas",
    });
  });

  test("replaces stored UTMs when a new landing query carries fresh UTMs", () => {
    const storage = memoryStorage();
    captureUtmFromSearch("?utm_source=tiktok&utm_campaign=xmas", storage);
    captureUtmFromSearch("?utm_source=recipient_invite", storage);
    expect(readUtmParams(storage)).toEqual({ utm_source: "recipient_invite" });
  });

  test("captureUtmFromUrl extracts only clean UTMs and never stores paths or Invite slugs", () => {
    const storage = memoryStorage();
    expect(captureUtmFromUrl("https://sayyesly.site/invite/M8rqKCdVS6?utm_source=telegram&utm_medium=group_cta", storage)).toEqual({
      utm_source: "telegram",
      utm_medium: "group_cta",
    });
    expect(captureUtmFromUrl("/?utm_source=recipient_invite", storage)).toEqual({
      utm_source: "recipient_invite",
    });
  });

  test("filters tampered or corrupt values when reading from storage", () => {
    const tampered = memoryStorage({
      "sayyesly:utm": JSON.stringify({
        utm_source: "instagram",
        utm_medium: "https://sayyesly.site/invite/M8rqKCdVS6",
        utm_campaign: "holiday",
        utm_term: "should_not_pass",
        slug: "M8rqKCdVS6",
      }),
    });
    expect(readUtmParams(tampered)).toEqual({ utm_source: "instagram", utm_campaign: "holiday" });

    const broken = memoryStorage({ "sayyesly:utm": "{not-json" });
    expect(readUtmParams(broken)).toEqual({});
  });

  test("degrades silently when storage throws", () => {
    expect(captureUtmFromSearch("?utm_source=tiktok", throwingStorage)).toEqual({ utm_source: "tiktok" });
    expect(readUtmParams(throwingStorage)).toEqual({});
  });
});
