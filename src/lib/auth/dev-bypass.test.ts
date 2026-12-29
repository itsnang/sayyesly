import { describe, expect, test } from "bun:test";
import { isDevAuthBypassEnabled } from "./dev-bypass";

describe("isDevAuthBypassEnabled", () => {
  test("is enabled strictly in local development with no Vercel deployment env", () => {
    expect(isDevAuthBypassEnabled("development", undefined)).toBe(true);
    expect(isDevAuthBypassEnabled("development", "")).toBe(true);
  });

  test("is always disabled in production, test, and any Vercel environment", () => {
    expect(isDevAuthBypassEnabled("production", undefined)).toBe(false);
    expect(isDevAuthBypassEnabled("test", undefined)).toBe(false);
    expect(isDevAuthBypassEnabled("development", "preview")).toBe(false);
    expect(isDevAuthBypassEnabled("development", "production")).toBe(false);
    expect(isDevAuthBypassEnabled(undefined, undefined)).toBe(false);
  });
});
