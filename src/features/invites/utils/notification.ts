import { AnswerKind } from "@/lib/enums";
import type { InlineKeyboardButton, InlineKeyboardMarkup } from "@/lib/telegram/client";
import { escapeHtml } from "@/lib/telegram/html";
import { safeHttpUrl } from "@/lib/validation";

export type NotificationStop = {
  title: string;
  place?: string | null;
  time?: string | null;
};

export type AnswerNotificationInput = {
  recipientName: string;
  kind: AnswerKind;
  startsAt: Date | null;
  timezone: string;
  place: string | null;
  mapUrl: string | null;
  stops?: readonly NotificationStop[];
  note: string | null;
  noDodges: number;
};

/** The Telegram message (HTML parse mode) telling the Creator and Linked groups about an Answer. */
export function answerNotification(input: AnswerNotificationInput): string {
  // The Recipient name is optional; without one the message says "They".
  const name = input.recipientName.trim() ? escapeHtml(input.recipientName.trim()) : "They";
  const note = input.note ? `💬 <i>"${escapeHtml(input.note)}"</i>` : null;

  if (input.kind === AnswerKind.MaybeLater) {
    const lines = [`💌 <b>${name} said maybe another time.</b>`, ""];
    if (note) lines.push(note, "");
    lines.push("Not a no, just another time — you can always reopen the invite when you're both free ✨");
    return lines.join("\n");
  }

  const lines = [`🎉 <b>${name} said YES!</b>`, ""];
  if (input.startsAt) {
    const date = new Intl.DateTimeFormat("en-US", {
      timeZone: input.timezone,
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(input.startsAt);
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: input.timezone,
      hour: "numeric",
      minute: "2-digit",
    }).format(input.startsAt);
    lines.push(`📅 <b>${date}</b> · ${time}`);
  }
  const stops = (input.stops ?? []).filter((stop) => stop.title.trim() || stop.place?.trim());
  if (stops.length > 1) {
    lines.push("📍 <b>Plan:</b>");
    stops.forEach((stop, index) => {
      lines.push(`${index + 1}. ${formatStopLine(stop)}`);
    });
  } else {
    const singlePlace =
      input.place?.trim() || stops[0]?.place?.trim() || stops[0]?.title.trim() || null;
    if (singlePlace) lines.push(`📍 ${escapeHtml(singlePlace)}`);
  }

  const safeMap = safeHttpUrl(input.mapUrl);
  if (safeMap) lines.push(`🗺 ${escapeHtml(safeMap)}`);
  if (note) lines.push("", note);
  if (input.noDodges > 0) lines.push("", `(${name} tried to click No ${tries(input.noDodges)} 😂)`);

  return lines.join("\n");
}

function formatStopLine(stop: NotificationStop): string {
  const title = stop.title.trim();
  const place = stop.place?.trim() ?? "";
  const time = stop.time?.trim() ?? "";
  const samePlace = place.toLowerCase() === title.toLowerCase();
  const label = title && place && !samePlace ? `${title} · ${place}` : title || place;
  const suffix = time ? ` (${time})` : "";
  return `${escapeHtml(label)}${escapeHtml(suffix)}`;
}

function tries(n: number): string {
  return n === 1 ? "once" : `${n} times`;
}

/** Inline CTA keyboard attached to every Linked group Answer notification. */
export function groupAnswerKeyboard(appUrl: string): InlineKeyboardMarkup | undefined {
  const base = safeHttpUrl(appUrl);
  if (!base) return undefined;
  const url = new URL("/", base);
  url.searchParams.set("utm_source", "telegram_group");
  return {
    inline_keyboard: [[{ text: "💌 Ask someone out with sayyesly", url: url.toString() }]],
  };
}

export type CreatorAnswerKeyboardInput = {
  kind: AnswerKind;
  slug: string;
  appUrl: string;
  startsAt: Date | null;
  mapUrl: string | null;
};

/** Inline utility buttons (Map + Calendar) attached to a Creator's YES DM. */
export function creatorAnswerKeyboard(input: CreatorAnswerKeyboardInput): InlineKeyboardMarkup | undefined {
  if (input.kind !== AnswerKind.Yes) return undefined;
  const row: InlineKeyboardButton[] = [];
  const safeMap = safeHttpUrl(input.mapUrl);
  if (safeMap) {
    row.push({ text: "📍 Open Map", url: safeMap });
  }
  const base = safeHttpUrl(input.appUrl);
  const slug = input.slug.trim();
  if (base && input.startsAt && slug) {
    const calendarUrl = new URL(`/api/invites/${encodeURIComponent(slug)}/calendar`, base).toString();
    row.push({ text: "📅 Add to Calendar", url: calendarUrl });
  }
  return row.length > 0 ? { inline_keyboard: [row] } : undefined;
}
