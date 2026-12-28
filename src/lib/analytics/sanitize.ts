/**
 * What may leave the browser for analytics (PostHog's `before_send`).
 *
 * - An Invite's slug is its secret: anyone with the link can open it. Every
 *   string that holds an Invite path gets the slug replaced with `[slug]`.
 * - Query strings and fragments are dropped from URLs and referrers
 *   (`?next=`, `?created=1`, …): they're never needed and can carry anything.
 * - Page titles are dropped: an Invite's title is its question.
 * - An error's message is dropped: it can quote a name, a question or a slug.
 *   An exception keeps its type, its stack frames (with the URL rules above)
 *   and whatever ids and enums our own code attached.
 *
 * Applied to the event's own properties and to the person properties PostHog
 * attaches (`$set`, `$set_once`), which repeat the first URL and referrer.
 */

import { sanitizeUtmValue } from "./utm";

type Props = Record<string, unknown>;
type Event = { properties: Props; $set?: Props | undefined; $set_once?: Props | undefined };

const INVITE_PATH = /\/(invite|i|api\/invites)\/[^/?#\s]+/g;
const URL_KEY = /url|referrer|pathname/i;
const TITLE_KEY = /^\$?title$/;
const UTM_KEY = /^(?:\$initial_)?utm_/i;

const MESSAGE_KEYS = new Set(["$exception_message", "$exception_values"]);
const ALLOWED_UTM_KEYS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "$initial_utm_source",
  "$initial_utm_medium",
  "$initial_utm_campaign",
]);
const PII_KEYS = new Set([
  "slug",
  "inviteSlug",
  "invite_slug",
  "name",
  "recipientName",
  "recipient_name",
  "question",
  "note",
  "message",
  "username",
]);

function cleanUrl(value: string): string {
  return value.replace(/[?#].*$/, "").replace(INVITE_PATH, "/$1/[slug]");
}

function isRecord(value: unknown): value is Props {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanFrame(frame: unknown): unknown {
  if (!isRecord(frame)) return frame;
  const out: Props = { ...frame };
  for (const key of ["filename", "abs_path"]) {
    const value = out[key];
    if (typeof value === "string") out[key] = cleanUrl(value);
  }
  return out;
}

function cleanException(item: unknown): unknown {
  if (!isRecord(item)) return item;
  const { stacktrace, ...rest } = item;
  delete rest.value;
  if (!isRecord(stacktrace) || !Array.isArray(stacktrace.frames)) return { ...rest, ...(stacktrace ? { stacktrace } : {}) };
  return { ...rest, stacktrace: { ...stacktrace, frames: stacktrace.frames.map(cleanFrame) } };
}

function clean(props: Props): Props {
  const out: Props = {};
  for (const [key, value] of Object.entries(props)) {
    if (TITLE_KEY.test(key) || MESSAGE_KEYS.has(key) || PII_KEYS.has(key)) continue;
    if (UTM_KEY.test(key)) {
      if (!ALLOWED_UTM_KEYS.has(key)) continue;
      const cleanTag = sanitizeUtmValue(value);
      if (cleanTag !== null) out[key] = cleanTag;
      continue;
    }
    if (key === "$exception_list" && Array.isArray(value)) {
      out[key] = value.map(cleanException);
      continue;
    }
    if (typeof value !== "string") {
      out[key] = value;
      continue;
    }
    const noQuery = URL_KEY.test(key) ? value.replace(/[?#].*$/, "") : value;
    out[key] = noQuery.replace(INVITE_PATH, "/$1/[slug]");
  }
  return out;
}

export function sanitizeEvent<E extends Event>(event: E | null): E | null {
  if (!event) return null;
  return {
    ...event,
    properties: clean(event.properties),
    ...(event.$set ? { $set: clean(event.$set) } : {}),
    ...(event.$set_once ? { $set_once: clean(event.$set_once) } : {}),
  };
}
