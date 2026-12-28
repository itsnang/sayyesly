import { describe, expect, test } from "bun:test";
import { buildAndroidBrowserIntentUrl, buildWebViewRescueUrl, isAndroidUserAgent, isInAppWebView } from "./webview";

describe("isInAppWebView", () => {
  test.each([
    ["TikTok iOS", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_34.0.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/en Region/US BytedanceWebview/d8a21c6"],
    ["TikTok Android", "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.0.0 Mobile Safari/537.36 TikTok/34.5.0"],
    ["Instagram iOS", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F79 Instagram 330.0.0.23.92"],
    ["Facebook iOS", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F79 [FBAN/FBIOS;FBAV/462.0.0.47.107;]"],
    ["Messenger Android", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/462.0.0.0;Messenger]"],
    ["Line iOS", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F79 Safari Line/14.8.0"],
  ])("detects %s as an in-app WebView", (_label, ua) => {
    expect(isInAppWebView(ua)).toBe(true);
  });

  test.each([
    ["iOS Safari", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"],
    ["Android Chrome", "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36"],
    ["Desktop Firefox", "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0"],
    ["Word ending in Line/", "Mozilla/5.0 Online/1.0 Safari/604.1"],
    ["Empty UA", ""],
  ])("does not flag %s", (_label, ua) => {
    expect(isInAppWebView(ua)).toBe(false);
  });
});

describe("isAndroidUserAgent", () => {
  test("distinguishes Android from iOS and desktop user agents", () => {
    expect(isAndroidUserAgent("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 TikTok/34.5.0")).toBe(true);
    expect(isAndroidUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) Instagram 330.0.0")).toBe(false);
    expect(isAndroidUserAgent("")).toBe(false);
  });
});

describe("buildWebViewRescueUrl", () => {
  const token = "eyJ2IjoxLCJ0IjoibG92ZS1ub3RlcyIsIm4iOiJNYWx5In0";

  test("preserves an existing ?draft=... parameter along with next and other params", () => {
    const url = `https://sayyesly.com/login?next=%2Fdashboard%2Finvites%2Fnew&draft=${token}&utm_source=tiktok`;
    expect(buildWebViewRescueUrl(url)).toBe(url);
  });

  test("preserves a draft embedded inside ?next=... and ensures top-level ?draft=...", () => {
    const url = `https://sayyesly.com/login?next=%2Fdashboard%2Finvites%2Fnew%3Fdraft%3D${token}`;
    const rescued = new URL(buildWebViewRescueUrl(url));
    expect(rescued.pathname).toBe("/login");
    expect(rescued.searchParams.get("draft")).toBe(token);
    expect(rescued.searchParams.get("next")).toBe(`/dashboard/invites/new?draft=${token}`);
  });

  test("attaches fallbackDraft when the current URL does not carry one yet", () => {
    const url = "https://sayyesly.com/login?next=%2Fdashboard%2Finvites%2Fnew";
    const rescued = new URL(buildWebViewRescueUrl(url, token));
    expect(rescued.searchParams.get("next")).toBe("/dashboard/invites/new");
    expect(rescued.searchParams.get("draft")).toBe(token);
  });

  test("ignores invalid fallbackDraft tokens and handles malformed URLs safely", () => {
    const url = "https://sayyesly.com/login?next=%2Fdashboard";
    expect(buildWebViewRescueUrl(url, "invalid token!")).toBe(url);
    expect(buildWebViewRescueUrl("not a url", token)).toBe("not a url");
  });
});

describe("buildAndroidBrowserIntentUrl", () => {
  const token = "eyJ2IjoxLCJ0IjoibG92ZS1ub3RlcyJ9";

  test("wraps https rescue URLs in an Android browsable intent while preserving ?draft=...", () => {
    const rescue = `https://sayyesly.com/login?next=%2Fdashboard%2Finvites%2Fnew&draft=${token}`;
    expect(buildAndroidBrowserIntentUrl(rescue)).toBe(
      `intent://sayyesly.com/login?next=%2Fdashboard%2Finvites%2Fnew&draft=${token}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`,
    );
  });

  test("strips crafted #Intent fragments to prevent Android intent URI injection", () => {
    const malicious = `https://sayyesly.com/login?draft=${token}#Intent;scheme=https;S.browser_fallback_url=https://evil.example;end`;
    expect(buildAndroidBrowserIntentUrl(malicious)).toBe(
      `intent://sayyesly.com/login?draft=${token}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`,
    );
  });

  test("strips benign hash fragments while preserving path and query parameters", () => {
    const withHash = `https://sayyesly.com/login?next=%2Fdashboard&draft=${token}#section`;
    expect(buildAndroidBrowserIntentUrl(withHash)).toBe(
      `intent://sayyesly.com/login?next=%2Fdashboard&draft=${token}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`,
    );
  });

  test("refuses non-http(s) URLs", () => {
    expect(buildAndroidBrowserIntentUrl("javascript:alert(1)")).toBeNull();
    expect(buildAndroidBrowserIntentUrl("not-a-url")).toBeNull();
  });
});
