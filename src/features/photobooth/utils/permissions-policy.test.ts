import { describe, expect, test } from "bun:test";
import nextConfig from "../../../../next.config";

describe("next.config.ts Permissions-Policy scoping", () => {
  test("blocks camera on /:path* and enables camera=(self) strictly on /booth placed after /:path*", async () => {
    expect(typeof nextConfig.headers).toBe("function");
    const rules = await nextConfig.headers!();

    const wildcardIndex = rules.findIndex((rule) => rule.source === "/:path*");
    const boothIndex = rules.findIndex((rule) => rule.source === "/booth");

    expect(wildcardIndex).toBeGreaterThanOrEqual(0);
    expect(boothIndex).toBeGreaterThan(wildcardIndex);

    const wildcardPolicy = rules[wildcardIndex]?.headers.find((h) => h.key === "Permissions-Policy")?.value;
    const boothPolicy = rules[boothIndex]?.headers.find((h) => h.key === "Permissions-Policy")?.value;

    expect(wildcardPolicy).toBe("camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    expect(boothPolicy).toBe("camera=(self), microphone=(), geolocation=(), payment=(), usb=()");

    const cameraAllowedSources = rules
      .filter((rule) =>
        rule.headers.some((h) => h.key === "Permissions-Policy" && h.value.includes("camera=(self)")),
      )
      .map((rule) => rule.source);

    expect(cameraAllowedSources).toEqual(["/booth"]);
  });
});
