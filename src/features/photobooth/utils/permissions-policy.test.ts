import { describe, expect, test } from "bun:test";
import nextConfig from "../../../../next.config";

describe("next.config.ts Permissions-Policy scoping", () => {
  test("blocks camera on /:path* and enables camera=(self) strictly on /booth and /invite/:slug/booth placed after /:path*", async () => {
    expect(typeof nextConfig.headers).toBe("function");
    const rules = await nextConfig.headers!();

    const wildcardIndex = rules.findIndex((rule) => rule.source === "/:path*");
    const standaloneBoothIndex = rules.findIndex((rule) => rule.source === "/booth");
    const inviteBoothIndex = rules.findIndex((rule) => rule.source === "/invite/:slug/booth");

    expect(wildcardIndex).toBeGreaterThanOrEqual(0);
    expect(standaloneBoothIndex).toBeGreaterThan(wildcardIndex);
    expect(inviteBoothIndex).toBeGreaterThan(wildcardIndex);

    const wildcardPolicy = rules[wildcardIndex]?.headers.find((h) => h.key === "Permissions-Policy")?.value;
    const standaloneBoothPolicy = rules[standaloneBoothIndex]?.headers.find(
      (h) => h.key === "Permissions-Policy",
    )?.value;
    const inviteBoothPolicy = rules[inviteBoothIndex]?.headers.find((h) => h.key === "Permissions-Policy")?.value;

    expect(wildcardPolicy).toBe("camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    expect(standaloneBoothPolicy).toBe("camera=(self), microphone=(), geolocation=(), payment=(), usb=()");
    expect(inviteBoothPolicy).toBe("camera=(self), microphone=(), geolocation=(), payment=(), usb=()");

    const cameraAllowedSources = rules
      .filter((rule) =>
        rule.headers.some((h) => h.key === "Permissions-Policy" && h.value.includes("camera=(self)")),
      )
      .map((rule) => rule.source);

    expect(cameraAllowedSources).toEqual(["/booth", "/invite/:slug/booth"]);
  });
});
