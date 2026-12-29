import { describe, expect, mock, test } from "bun:test";

mock.module("server-only", () => ({}));

const { SITE_URL } = await import("@/lib/site");
const { default: sitemap } = await import("./sitemap");

describe("sitemap", () => {
  test("includes /booth alongside existing public routes with valid metadata", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain(SITE_URL);
    expect(urls).toContain(`${SITE_URL}/valentine`);
    expect(urls).toContain(`${SITE_URL}/booth`);
    expect(urls).toContain(`${SITE_URL}/demo`);
    expect(urls).toContain(`${SITE_URL}/terms`);
    expect(urls).toContain(`${SITE_URL}/privacy`);
    expect(urls).toContain(`${SITE_URL}/refunds`);

    const boothEntry = entries.find((entry) => entry.url === `${SITE_URL}/booth`);
    expect(boothEntry).toBeDefined();
    expect(boothEntry?.changeFrequency).toBe("monthly");
    expect(boothEntry?.priority).toBe(0.8);
    expect(boothEntry?.lastModified).toBeInstanceOf(Date);
  });
});
