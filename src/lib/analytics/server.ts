import "server-only";
import { PostHog } from "posthog-node";
import type { LogContext } from "@/lib/logger/logger";
import type { AnalyticsEvent, PropsArg } from "./events";
import { posthogHosts } from "./posthog-host";
import { sanitizeEvent } from "./sanitize";

let client: PostHog | null = null;
let clientKey: string | undefined;

function getClient(): PostHog | null {
  // Same project key as the browser's (public by design); off when it isn't set.
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return null;
  if (!client || clientKey !== key) {
    clientKey = key;
    // Serverless functions freeze after responding: send each event at once, don't batch.
    client = new PostHog(key, {
      host: posthogHosts(process.env.NEXT_PUBLIC_POSTHOG_HOST).ingest,
      flushAt: 1,
      flushInterval: 0,
      before_send: (event) => (event ? { ...event, properties: sanitizeEvent({ properties: event.properties ?? {} })?.properties ?? {} } : null),
    });
  }
  return client;
}

/**
 * Captures a typed server-side analytics event immediately (safe for serverless
 * route handlers and webhooks). Passes properties through `sanitizeEvent`, uses
 * no Person profile, no-ops when the PostHog key is missing, and never throws.
 */
export async function captureServerEvent<E extends AnalyticsEvent>(event: E, ...[props]: PropsArg<E>): Promise<void> {
  const ph = getClient();
  if (!ph) return;
  try {
    const sanitized = sanitizeEvent({ properties: { ...(props ?? {}) } as Record<string, unknown> });
    if (!sanitized) return;
    await ph.captureImmediate({
      distinctId: "server",
      event,
      properties: { $process_person_profile: false, ...sanitized.properties },
    });
  } catch {
    // Analytics being down must never break auth callbacks or payment webhooks.
  }
}

/**
 * Sends a server error to PostHog. Anonymous like the browser side: one
 * constant distinct id and no Person profile, so the Creator id (when the
 * caller has one) is only an event property. Never throws.
 */
export async function reportServerException(error: unknown, props: LogContext): Promise<void> {
  try {
    await getClient()?.captureExceptionImmediate(error, "server", { $process_person_profile: false, ...props });
  } catch {
    // Error tracking being down must not become another error.
  }
}
