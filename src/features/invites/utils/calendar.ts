import { AnswerKind } from "@/lib/enums";
import type { Plan, PublicAnswer, PublicInvite } from "../types";
import { questionText } from "./question";

const CRLF = "\r\n";
const MAX_LINE_OCTETS = 75;
const DEFAULT_DURATION_MINUTES = 120;
const encoder = new TextEncoder();

export type CalendarBuildOptions = {
  now?: Date;
  durationMinutes?: number;
  inviteUrl?: string;
};

/** Formats a UTC Date as RFC 5545 DATE-TIME (`YYYYMMDDTHHMMSSZ`). */
function formatUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

/** Escapes text per RFC 5545 §3.3.11 and strips unsafe control characters. */
function escapeIcsText(value: string): string {
  return value
    .replace(/\r\n|\r|\n/g, "\n")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/** Folds a single RFC 5545 content line so no line exceeds 75 UTF-8 octets. */
function foldIcsLine(line: string): string {
  if (encoder.encode(line).length <= MAX_LINE_OCTETS) return line;
  const parts: string[] = [];
  let current = "";
  let currentBytes = 0;
  let limit = MAX_LINE_OCTETS;

  // Iterate by Unicode code points so multi-byte characters (Khmer, emojis) are never split.
  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > limit && current.length > 0) {
      parts.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
      limit = MAX_LINE_OCTETS;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) parts.push(current);
  return parts.join(CRLF);
}

/** Builds a human-readable plain-text description shared by `.ics` and Google Calendar. */
function buildDescription(
  question: string,
  summary: string,
  plan: Plan,
  answer: PublicAnswer,
  inviteUrl?: string,
): string {
  const sections: string[] = [];

  if (question && question !== summary) {
    sections.push(question);
  }

  if (plan.stops.length > 1) {
    const stopLines = plan.stops.map((stop, idx) => {
      const head = stop.time ? `${idx + 1}. ${stop.title} (${stop.time})` : `${idx + 1}. ${stop.title}`;
      const tail = [stop.place?.trim(), stop.mapUrl?.trim()].filter(Boolean);
      return tail.length > 0 ? `${head} — ${tail.join(" — ")}` : head;
    });
    sections.push(`Plan:\n${stopLines.join("\n")}`);
  } else {
    const mapUrl = plan.mapUrl ?? plan.stops[0]?.mapUrl ?? null;
    if (mapUrl) sections.push(`Map: ${mapUrl}`);
  }

  if (plan.dressCode?.trim()) sections.push(`Dress code: ${plan.dressCode.trim()}`);
  if (plan.notes?.trim()) sections.push(`Notes: ${plan.notes.trim()}`);
  if (answer.note?.trim()) sections.push(`Note: ${answer.note.trim()}`);
  if (inviteUrl?.trim()) sections.push(`Invite: ${inviteUrl.trim()}`);
  sections.push("Made with sayyesly");

  return sections.join("\n\n");
}

/** Resolves the calendar event title, location, start/end dates, and description. */
function resolveEvent(
  invite: PublicInvite,
  answerInput: PublicAnswer | null | undefined,
  options: CalendarBuildOptions = {},
) {
  const answer = answerInput === undefined ? invite.answer : answerInput;
  if (!answer || answer.answer !== AnswerKind.Yes || !answer.startsAt) return null;

  const start = new Date(answer.startsAt);
  if (Number.isNaN(start.getTime())) return null;

  const durationMinutes = options.durationMinutes ?? DEFAULT_DURATION_MINUTES;
  const end = new Date(start.getTime() + durationMinutes * 60_000);

  const { plan } = invite;
  const question = questionText(invite.question).trim();
  const summary = plan.title?.trim() || plan.activity?.trim() || plan.place?.trim() || question || "sayyesly plan";
  const location =
    (plan.stops.length > 1 ? plan.stops[0]?.place?.trim() : null) ||
    plan.place?.trim() ||
    plan.stops[0]?.place?.trim() ||
    null;
  const description = buildDescription(question, summary, plan, answer, options.inviteUrl);

  return { answer, start, end, summary, location, description };
}

/** Builds an RFC 5545 `.ics` calendar string for an answered `Yes` Invite, or null otherwise. */
export function buildIcs(
  invite: PublicInvite,
  answer?: PublicAnswer | null,
  options: CalendarBuildOptions = {},
): string | null {
  const event = resolveEvent(invite, answer, options);
  if (!event) return null;

  const safeSlug = invite.slug.replace(/[^a-zA-Z0-9_-]/g, "") || "invite";
  const now = options.now ?? new Date();

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//sayyesly//Invite Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${safeSlug}@sayyesly.com`,
    `DTSTAMP:${formatUtc(now)}`,
    `DTSTART:${formatUtc(event.start)}`,
    `DTEND:${formatUtc(event.end)}`,
    `SUMMARY:${escapeIcsText(event.summary)}`,
    ...(event.location ? [`LOCATION:${escapeIcsText(event.location)}`] : []),
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(foldIcsLine);

  return `${lines.join(CRLF)}${CRLF}`;
}

/** Builds a Google Calendar event creation URL for an answered `Yes` Invite, or null otherwise. */
export function buildGoogleCalendarUrl(
  invite: PublicInvite,
  answer?: PublicAnswer | null,
  options: CalendarBuildOptions = {},
): string | null {
  const event = resolveEvent(invite, answer, options);
  if (!event) return null;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.summary,
    dates: `${formatUtc(event.start)}/${formatUtc(event.end)}`,
    ctz: invite.timezone,
    details: event.description,
  });
  if (event.location) params.set("location", event.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Safe ASCII `.ics` filename derived from the Invite's slug. */
export function calendarFilename(invite: Pick<PublicInvite, "slug">): string {
  const safe = invite.slug.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "invite";
  return `sayyesly-${safe}.ics`;
}
