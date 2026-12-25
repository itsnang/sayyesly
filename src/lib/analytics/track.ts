import type { PostHog } from "posthog-js";
import type { AnalyticsEvent, AnalyticsEvents, PropsArg } from "./events";
import { sanitizeEvent } from "./sanitize";
import { captureUtmFromLocation } from "./utm";

// Off unless a PostHog project key is configured (public, inlined at build).
const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
export const analyticsEnabled = Boolean(posthogKey);

type QueuedEvent = { event: string; props: Record<string, unknown>; beacon: boolean };

// PostHog loads asynchronously so events fired before init completes wait here
// and flush via sendBeacon if the page unloads first (e.g. fast OIDC login click).
let client: PostHog | null = null;
let fallbackId: string | null = null;
const waiting: QueuedEvent[] = [];
const MAX_WAITING = 50;
const waitingErrors: [unknown, object][] = [];

// Key conversion events receive clean session UTM attribution (utm_source/medium/campaign only).
const UTM_CONVERSION_EVENTS: ReadonlySet<string> = new Set<AnalyticsEvent>([
  "login_started",
  "invite_created",
  "make_invite_clicked",
]);
// Events that commonly precede an immediate navigation use sendBeacon so the browser won't cancel them.
const BEACON_EVENTS: ReadonlySet<string> = new Set<AnalyticsEvent>([
  "login_started",
  "make_invite_clicked",
  "make_your_own_clicked",
  "demo_cta_clicked",
]);

function ephemeralDistinctId(): string {
  if (!fallbackId) {
    fallbackId = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : "anon";
  }
  return fallbackId;
}

function enrichProps(event: string, props: object): Record<string, unknown> {
  const base = { ...(props as Record<string, unknown>) };
  if (!UTM_CONVERSION_EVENTS.has(event)) return base;
  const utms = captureUtmFromLocation();
  return { ...utms, ...base };
}

function deliver(posthog: PostHog, event: string, props: Record<string, unknown>, beacon: boolean): void {
  posthog.capture(event, props, {
    send_instantly: true,
    transport: beacon ? "sendBeacon" : "fetch",
  });
}

// Our events are few and often come right before a page change (a login
// redirect), so they skip PostHog's batching; clicks and navigation events go
// by beacon, which survives the page unloading.
function send(event: string, props: object, beacon = false): void {
  if (!analyticsEnabled || typeof window === "undefined") return;
  const enriched = enrichProps(event, props);
  const useBeacon = beacon || BEACON_EVENTS.has(event);
  if (!client) {
    if (waiting.length < MAX_WAITING) waiting.push({ event, props: enriched, beacon: useBeacon });
    return;
  }
  deliver(client, event, enriched, useBeacon);
}

/** Records an analytics event. Does nothing when analytics is off. */
export function track<E extends AnalyticsEvent>(event: E, ...[props]: PropsArg<E>): void {
  send(event, props ?? {});
}

/** Called once PostHog is ready: sends what was waiting, preserving beacon transport. */
export function attachAnalytics(posthog: PostHog): void {
  client = posthog;
  for (const item of waiting.splice(0)) deliver(posthog, item.event, item.props, item.beacon);
  for (const [error, props] of waitingErrors.splice(0)) posthog.captureException(error, props);
}

/**
 * Flushes any queued early events via same-origin `navigator.sendBeacon` if the
 * visitor navigates away before `posthog-js` finishes initializing. Every event
 * passes through `sanitizeEvent` so privacy guarantees still hold.
 */
export function flushPendingAnalytics(): void {
  if (!analyticsEnabled || !posthogKey || typeof window === "undefined" || client || waiting.length === 0) return;
  if (typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function") return;

  const pending = waiting.splice(0);
  const distinctId = ephemeralDistinctId();
  const batch = pending
    .map((item) => {
      const sanitized = sanitizeEvent({
        properties: {
          $process_person_profile: false,
          $current_url: window.location.href,
          $pathname: window.location.pathname,
          ...item.props,
        },
      });
      if (!sanitized) return null;
      return {
        event: item.event,
        distinct_id: distinctId,
        properties: sanitized.properties,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  if (batch.length === 0) return;
  try {
    const payload = JSON.stringify({ api_key: posthogKey, batch });
    navigator.sendBeacon("/ingest/batch/", new Blob([payload], { type: "application/json" }));
  } catch {
    // Unload flush must never throw.
  }
}

/**
 * Reports an error the browser caught for us (an error boundary). Unhandled
 * errors are caught by PostHog itself; this is for the ones React swallows.
 * The message is dropped before sending (sanitize.ts), the digest links it to the server's report.
 */
export function reportError(error: unknown, props: { digest?: string | undefined } = {}): void {
  if (!analyticsEnabled || typeof window === "undefined") return;
  const extra = { ...(props.digest ? { digest: props.digest } : {}) };
  if (client) client.captureException(error, extra);
  else if (waitingErrors.length < MAX_WAITING) waitingErrors.push([error, extra]);
}

/**
 * Attributes that record an event when the element is clicked, for links in
 * server components. The click listener set up with PostHog reads them.
 */
export function trackClick<E extends AnalyticsEvent>(event: E, ...[props]: PropsArg<E>) {
  return { "data-track": event, ...(props ? { "data-track-props": JSON.stringify(props) } : {}) };
}

/** The listener behind trackClick. */
export function onTrackedClick(e: MouseEvent): void {
  const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-track]") : null;
  if (!el?.dataset.track) return;
  let props: object = {};
  try {
    props = el.dataset.trackProps ? (JSON.parse(el.dataset.trackProps) as object) : {};
  } catch {
    // Malformed attributes are our bug, not the visitor's; send the event without props.
  }
  // The name and props were typed when trackClick built the attributes.
  send(el.dataset.track, props, true);
}

export type { AnalyticsEvents };
