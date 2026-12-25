// Anonymous product analytics (PostHog, US cloud). Boots via microtask right
// after instrumentation runs so early top-of-funnel clicks don't vanish behind
// an idle timeout, while keeping synchronous startup lightweight. Off unless
// NEXT_PUBLIC_POSTHOG_KEY is set. See docs: spec itsnang/sayyesly#94.
import { posthogHosts } from "@/lib/analytics/posthog-host";
import { sanitizeEvent } from "@/lib/analytics/sanitize";
import { analyticsEnabled, attachAnalytics, flushPendingAnalytics, onTrackedClick, reportError } from "@/lib/analytics/track";
import { captureUtmFromLocation, captureUtmFromUrl } from "@/lib/analytics/utm";

// Capture clean UTM tags immediately on entry so they survive internal redirects
// and the round trip through Telegram OIDC login.
captureUtmFromLocation();

export function onRouterTransitionStart(url: string) {
  captureUtmFromUrl(url);
}

async function startAnalytics() {
  const { default: posthog } = await import("posthog-js");
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    // Same-origin: next.config.ts forwards /ingest to PostHog's US hosts.
    api_host: "/ingest",
    ui_host: posthogHosts(process.env.NEXT_PUBLIC_POSTHOG_HOST).app,
    // Modern fetch transport (keepalive) by default; navigation clicks use sendBeacon explicitly.
    api_transport: "fetch",
    // No cookies or storage, and nobody is ever identified.
    persistence: "memory",
    person_profiles: "identified_only",
    // Our own UTM helper attaches only clean utm_source/medium/campaign tags; don't auto-scrape query strings.
    save_campaign_params: false,
    // Page views (including client-side navigation) and our own events only.
    capture_pageview: "history_change",
    capture_pageleave: false,
    autocapture: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_performance: false,
    // PostHog's own exception capture lazy-loads a script, which the line below blocks:
    // unhandled errors and rejections are caught by the listeners at the bottom instead.
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_product_tours: true,
    disable_web_experiments: true,
    advanced_disable_flags: true,
    // Never fetch extra PostHog scripts (the CSP only trusts our own).
    disable_external_dependency_loading: true,
    before_send: sanitizeEvent,
  });
  attachAnalytics(posthog);
}

if (analyticsEnabled) {
  document.addEventListener("click", onTrackedClick, { capture: true });
  // If the visitor navigates away (e.g. clicking Telegram login) before posthog-js
  // finishes loading, flush queued clicks immediately via sendBeacon.
  window.addEventListener("pagehide", flushPendingAnalytics);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPendingAnalytics();
  });
  // Unhandled errors and rejections (error boundaries report their own); the message is dropped by sanitizeEvent.
  window.addEventListener("error", (e) => {
    // A cross-origin script's error has no details to send.
    if (e.error) reportError(e.error);
  });
  window.addEventListener("unhandledrejection", (e) => reportError(e.reason));
  queueMicrotask(() => void startAnalytics().catch(() => {}));
}
