import { describe, expect, test } from "bun:test";
import { AnswerKind, TimeOfDay } from "@/lib/enums";
import type { PublicAnswer, PublicInvite } from "../types";
import { buildGoogleCalendarUrl, buildIcs, calendarFilename } from "./calendar";

function makeInvite(overrides: Partial<PublicInvite> = {}): PublicInvite {
  return {
    slug: "coffee-with-sreyneang",
    themeId: "kitten-soft",
    recipientName: "Sreyneang",
    question: [
      { text: "Coffee ", emphasis: false },
      { text: "tomorrow", emphasis: true },
      { text: "?", emphasis: false },
    ],
    message: null,
    imageUrl: null,
    plan: {
      place: "Brown Coffee Riverside",
      activity: "Matcha & pastries",
      mapUrl: "https://maps.google.com/?q=Brown+Coffee",
      dressCode: "Comfy casual",
      notes: "I'll grab a window table",
      photos: [],
      title: null,
      stops: [],
    },
    timezone: "Asia/Phnom_Penh",
    timeSlots: [],
    allowCustomTime: true,
    timeOfDay: TimeOfDay.Afternoon,
    song: null,
    answer: null,
    expired: false,
    ...overrides,
  };
}

const YES_ANSWER: PublicAnswer = {
  answer: AnswerKind.Yes,
  startsAt: "2026-12-25T11:30:00.000Z",
  note: "Can't wait!",
};

const NOW = new Date("2026-12-24T08:00:00.000Z");

describe("buildIcs", () => {
  test("returns null when the invite is unanswered, maybe_later, or missing startsAt", () => {
    const invite = makeInvite();
    expect(buildIcs(invite, null, { now: NOW })).toBeNull();
    expect(buildIcs(invite, { answer: AnswerKind.MaybeLater, startsAt: null, note: null }, { now: NOW })).toBeNull();
    expect(buildIcs(invite, { answer: AnswerKind.Yes, startsAt: null, note: null }, { now: NOW })).toBeNull();
  });

  test("generates an RFC 5545 VCALENDAR with CRLF line endings and UTC DTSTART/DTEND", () => {
    const invite = makeInvite({ answer: YES_ANSWER });
    const ics = buildIcs(invite, undefined, { now: NOW });

    expect(ics).not.toBeNull();
    // Every line terminator must be CRLF (\r\n), with no bare LF.
    expect(ics!.endsWith("\r\n")).toBe(true);
    expect(ics!.replaceAll("\r\n", "")).not.toContain("\n");
    expect(ics!.replaceAll("\r\n", "")).not.toContain("\r");

    const lines = ics!.split("\r\n");
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines).toContain("VERSION:2.0");
    expect(lines).toContain("PRODID:-//sayyesly//Invite Calendar//EN");
    expect(lines).toContain("CALSCALE:GREGORIAN");
    expect(lines).toContain("METHOD:PUBLISH");
    expect(lines).toContain("BEGIN:VEVENT");
    expect(lines).toContain("UID:coffee-with-sreyneang@sayyesly.com");
    expect(lines).toContain("DTSTAMP:20261224T080000Z");
    expect(lines).toContain("DTSTART:20261225T113000Z");
    expect(lines).toContain("DTEND:20261225T133000Z");
    expect(lines).toContain("SUMMARY:Matcha & pastries");
    expect(lines).toContain("LOCATION:Brown Coffee Riverside");
    expect(lines).toContain("END:VEVENT");
    expect(lines.at(-2)).toBe("END:VCALENDAR");
  });

  test("escapes RFC 5545 special characters (backslash, comma, semicolon, newline) and folds long lines at 75 octets", () => {
    const invite = makeInvite({
      plan: {
        place: "Café A, B; C\\D",
        activity: "Coffee, Tea; Cake\\Pie",
        mapUrl: "https://maps.google.com/?q=Cafe",
        dressCode: "Cozy, warm",
        notes: "Line 1\nLine 2; extra, note\\end",
        photos: [],
        title: null,
        stops: [],
      },
      answer: {
        answer: AnswerKind.Yes,
        startsAt: "2026-12-25T11:30:00.000Z",
        note: "See you there;\nbringing snacks!",
      },
    });

    const ics = buildIcs(invite, undefined, { now: NOW, inviteUrl: "https://sayyesly.com/invite/coffee-with-sreyneang" })!;
    // Unfold RFC 5545 folded lines (\r\n followed by a single space) to inspect full values
    const unfolded = ics.replaceAll("\r\n ", "");
    const lines = unfolded.split("\r\n");

    expect(lines).toContain("SUMMARY:Coffee\\, Tea\\; Cake\\\\Pie");
    expect(lines).toContain("LOCATION:Café A\\, B\\; C\\\\D");

    const descLine = lines.find((l) => l.startsWith("DESCRIPTION:"));
    expect(descLine).toBeDefined();
    expect(descLine).toContain("Line 1\\nLine 2\\; extra\\, note\\\\end");
    expect(descLine).toContain("See you there\\;\\nbringing snacks!");
    expect(descLine).toContain("Map: https://maps.google.com/?q=Cafe");
    expect(descLine).toContain("Dress code: Cozy\\, warm");
    expect(descLine).toContain("https://sayyesly.com/invite/coffee-with-sreyneang");

    // Verify every raw line is <= 75 UTF-8 bytes
    const rawLines = ics.split("\r\n");
    for (const line of rawLines) {
      expect(Buffer.byteLength(line, "utf8")).toBeLessThanOrEqual(75);
    }
  });

  test("formats multi-stop Binder plans into numbered stops in DESCRIPTION and uses first stop place for LOCATION", () => {
    const invite = makeInvite({
      themeId: "binder",
      plan: {
        place: null,
        activity: null,
        mapUrl: null,
        dressCode: "Sneakers",
        notes: "Bring a camera",
        photos: [],
        title: "Sunday Chapters",
        stops: [
          {
            title: "Morning Coffee",
            line: "first stop",
            time: "9:30 AM",
            description: "Iced lattes",
            place: "Tube Coffee",
            mapUrl: "https://maps.google.com/?q=Tube",
            photos: [],
          },
          {
            title: "Thrift Market",
            line: null,
            time: "11:00 AM",
            description: null,
            place: "Russian Market",
            mapUrl: null,
            photos: [],
          },
          {
            title: "Sunset Walk",
            line: null,
            time: null,
            description: null,
            place: "Riverside",
            mapUrl: "https://maps.google.com/?q=Riverside",
            photos: [],
          },
        ],
      },
      answer: YES_ANSWER,
    });

    const ics = buildIcs(invite, undefined, { now: NOW })!;
    const unfolded = ics.replaceAll("\r\n ", "");
    const lines = unfolded.split("\r\n");

    expect(lines).toContain("SUMMARY:Sunday Chapters");
    expect(lines).toContain("LOCATION:Tube Coffee");

    const descLine = lines.find((l) => l.startsWith("DESCRIPTION:"));
    expect(descLine).toBeDefined();
    expect(descLine).toContain("1. Morning Coffee (9:30 AM) — Tube Coffee — https://maps.google.com/?q=Tube");
    expect(descLine).toContain("2. Thrift Market (11:00 AM) — Russian Market");
    expect(descLine).toContain("3. Sunset Walk — Riverside — https://maps.google.com/?q=Riverside");
    expect(descLine).toContain("Dress code: Sneakers");
    expect(descLine).toContain("Notes: Bring a camera");
  });

  test("falls back to question text when plan has no title, activity, or place, and folds Khmer/emoji safely", () => {
    const invite = makeInvite({
      question: [{ text: "ញ៉ាំបាយជាមួយគ្នាថ្ងៃស្អែកទេ? 🎄✨ ញ៉ាំបាយជាមួយគ្នាថ្ងៃស្អែកទេ?", emphasis: false }],
      plan: {
        place: null,
        activity: null,
        mapUrl: null,
        dressCode: null,
        notes: null,
        photos: [],
        title: null,
        stops: [],
      },
      answer: YES_ANSWER,
    });

    const ics = buildIcs(invite, undefined, { now: NOW })!;
    for (const line of ics.split("\r\n")) {
      expect(Buffer.byteLength(line, "utf8")).toBeLessThanOrEqual(75);
      // No replacement char from split UTF-8 bytes
      expect(line).not.toContain("\uFFFD");
    }
    const unfolded = ics.replaceAll("\r\n ", "");
    expect(unfolded).toContain("SUMMARY:ញ៉ាំបាយជាមួយគ្នាថ្ងៃស្អែកទេ? 🎄✨ ញ៉ាំបាយជាមួយគ្នាថ្ងៃស្អែកទេ?");
    expect(unfolded).not.toContain("\r\nLOCATION:");
  });
});

describe("buildGoogleCalendarUrl", () => {
  test("returns null for non-Yes or missing startsAt answers", () => {
    const invite = makeInvite();
    expect(buildGoogleCalendarUrl(invite)).toBeNull();
    expect(
      buildGoogleCalendarUrl(invite, { answer: AnswerKind.MaybeLater, startsAt: null, note: null }),
    ).toBeNull();
  });

  test("builds a Google Calendar TEMPLATE URL with UTC dates, timezone, summary, location, and details", () => {
    const invite = makeInvite({ answer: YES_ANSWER });
    const raw = buildGoogleCalendarUrl(invite, undefined, { inviteUrl: "https://sayyesly.com/invite/coffee-with-sreyneang" });
    expect(raw).not.toBeNull();

    const url = new URL(raw!);
    expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(url.searchParams.get("action")).toBe("TEMPLATE");
    expect(url.searchParams.get("text")).toBe("Matcha & pastries");
    expect(url.searchParams.get("dates")).toBe("20261225T113000Z/20261225T133000Z");
    expect(url.searchParams.get("ctz")).toBe("Asia/Phnom_Penh");
    expect(url.searchParams.get("location")).toBe("Brown Coffee Riverside");

    const details = url.searchParams.get("details") ?? "";
    expect(details).toContain("Coffee tomorrow?");
    expect(details).toContain("Map: https://maps.google.com/?q=Brown+Coffee");
    expect(details).toContain("Dress code: Comfy casual");
    expect(details).toContain("Note: Can't wait!");
    expect(details).toContain("Made with sayyesly");
  });

  test("omits location param when the plan has no place", () => {
    const invite = makeInvite({
      plan: {
        place: null,
        activity: "Movie night",
        mapUrl: null,
        dressCode: null,
        notes: null,
        photos: [],
        title: null,
        stops: [],
      },
      answer: YES_ANSWER,
    });
    const url = new URL(buildGoogleCalendarUrl(invite)!);
    expect(url.searchParams.has("location")).toBe(false);
    expect(url.searchParams.get("text")).toBe("Movie night");
  });
});

describe("calendarFilename", () => {
  test("returns a safe ASCII .ics filename derived from the invite slug", () => {
    expect(calendarFilename(makeInvite({ slug: "coffee-with-sreyneang" }))).toBe("sayyesly-coffee-with-sreyneang.ics");
    expect(calendarFilename(makeInvite({ slug: "../evil\r\n" }))).toBe("sayyesly-evil.ics");
    expect(calendarFilename(makeInvite({ slug: "!!!" }))).toBe("sayyesly-invite.ics");
  });
});
