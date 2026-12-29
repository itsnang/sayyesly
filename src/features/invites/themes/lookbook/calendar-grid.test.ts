import { describe, expect, mock, test } from "bun:test";
import {
  buildSweetCalendarMonth,
  offeredSlotMonths,
  resolveInitialCalendarMonth,
} from "./calendar-grid";

const stubFont = () => ({ variable: "", className: "" });
mock.module("server-only", () => ({}));
mock.module("next/font/local", () => ({ default: stubFont }));
mock.module("next/font/google", () => ({
  Abril_Fatface: stubFont,
  Architects_Daughter: stubFont,
  Caveat: stubFont,
  Cormorant_Garamond: stubFont,
  Dancing_Script: stubFont,
  Geist: stubFont,
  Mansalva: stubFont,
  Nanum_Pen_Script: stubFont,
  Permanent_Marker: stubFont,
  Space_Grotesk: stubFont,
}));

describe("buildSweetCalendarMonth", () => {
  test("aligns days into 7-column week rows with leading and trailing nulls", () => {
    // April 2026 starts on Wednesday (weekday 3) and has 30 days.
    const month = buildSweetCalendarMonth({
      year: 2026,
      month: 3, // 0-based April
      timeSlots: [],
      timeZone: "Asia/Phnom_Penh",
    });

    expect(month.monthLabel).toBe("April 2026");
    expect(month.weeks).toHaveLength(5);
    for (const week of month.weeks) {
      expect(week).toHaveLength(7);
    }

    // First week: Sun..Tue are null, Wed is 1, Sat is 4
    expect(month.weeks[0]?.map((c) => c?.day ?? null)).toEqual([null, null, null, 1, 2, 3, 4]);
    // Last week: Sun is 26, Thu is 30, Fri..Sat are null
    expect(month.weeks[4]?.map((c) => c?.day ?? null)).toEqual([26, 27, 28, 29, 30, null, null]);
  });

  test("handles leap-year February with 29 days", () => {
    // February 2028 starts on Tuesday (weekday 2) and has 29 days.
    const month = buildSweetCalendarMonth({
      year: 2028,
      month: 1,
      timeSlots: [],
      timeZone: "UTC",
    });

    const days = month.weeks.flat().filter((c) => c !== null);
    expect(days).toHaveLength(29);
    expect(days[0]?.iso).toBe("2028-02-01");
    expect(days[28]?.iso).toBe("2028-02-29");
  });

  test("places offered Time slots on the day in the Invite's timezone, never UTC", () => {
    // 2026-04-18T18:30:00.000Z is 2026-04-19 01:30 in Asia/Phnom_Penh (UTC+7),
    // and 2026-04-18 11:30 in America/Los_Angeles (UTC-7).
    const slot = { id: "slot-tz", startsAt: "2026-04-18T18:30:00.000Z" };

    const pp = buildSweetCalendarMonth({
      year: 2026,
      month: 3,
      timeSlots: [slot],
      timeZone: "Asia/Phnom_Penh",
    });
    const la = buildSweetCalendarMonth({
      year: 2026,
      month: 3,
      timeSlots: [slot],
      timeZone: "America/Los_Angeles",
    });

    const ppDay18 = pp.weeks.flat().find((c) => c?.day === 18);
    const ppDay19 = pp.weeks.flat().find((c) => c?.day === 19);
    expect(ppDay18?.hasSlots).toBe(false);
    expect(ppDay19?.hasSlots).toBe(true);
    expect(ppDay19?.slots).toHaveLength(1);
    expect(ppDay19?.slots[0]?.id).toBe("slot-tz");
    expect(ppDay19?.slots[0]?.shortLabel).toBe("1:30am");

    const laDay18 = la.weeks.flat().find((c) => c?.day === 18);
    const laDay19 = la.weeks.flat().find((c) => c?.day === 19);
    expect(laDay18?.hasSlots).toBe(true);
    expect(laDay18?.slots[0]?.shortLabel).toBe("11:30am");
    expect(laDay19?.hasSlots).toBe(false);
  });

  test("groups multiple Time slots on the same local day in chronological order", () => {
    const slots = [
      // 17:00 Phnom Penh (10:00 UTC)
      { id: "slot-late", startsAt: "2026-04-18T10:00:00.000Z" },
      // 10:30 Phnom Penh (03:30 UTC)
      { id: "slot-early", startsAt: "2026-04-18T03:30:00.000Z" },
      // Different month — should not appear in April
      { id: "slot-may", startsAt: "2026-05-02T07:00:00.000Z" },
    ];

    const month = buildSweetCalendarMonth({
      year: 2026,
      month: 3,
      timeSlots: slots,
      timeZone: "Asia/Phnom_Penh",
    });

    const day18 = month.weeks.flat().find((c) => c?.day === 18);
    expect(day18?.hasSlots).toBe(true);
    expect(day18?.slots.map((s) => s.id)).toEqual(["slot-early", "slot-late"]);
    expect(day18?.slots.map((s) => s.shortLabel)).toEqual(["10:30am", "5pm"]);

    const otherDaysWithSlots = month.weeks.flat().filter((c) => c && c.day !== 18 && c.hasSlots);
    expect(otherDaysWithSlots).toHaveLength(0);
  });

  test("marks past dates and today using todayIso", () => {
    const month = buildSweetCalendarMonth({
      year: 2026,
      month: 3,
      timeSlots: [],
      timeZone: "Asia/Phnom_Penh",
      todayIso: "2026-04-15",
    });

    const cells = month.weeks.flat().filter((c) => c !== null);
    expect(cells.find((c) => c.day === 14)).toMatchObject({ isPast: true, isToday: false });
    expect(cells.find((c) => c.day === 15)).toMatchObject({ isPast: false, isToday: true });
    expect(cells.find((c) => c.day === 16)).toMatchObject({ isPast: false, isToday: false });
  });
});

describe("offeredSlotMonths & resolveInitialCalendarMonth", () => {
  test("returns unique sorted months across offered Time slots in the Invite timezone", () => {
    const months = offeredSlotMonths(
      [
        { id: "b", startsAt: "2026-05-02T09:00:00.000Z" },
        // 2026-04-30T18:00:00Z is 2026-05-01 01:00 in Asia/Phnom_Penh
        { id: "c", startsAt: "2026-04-30T18:00:00.000Z" },
        { id: "a", startsAt: "2026-04-12T05:00:00.000Z" },
      ],
      "Asia/Phnom_Penh",
    );

    expect(months).toEqual([
      { year: 2026, month: 3 },
      { year: 2026, month: 4 },
    ]);
  });

  test("picks the earliest offered slot month, or falls back when no slots are offered", () => {
    const fallback = { year: 2026, month: 3 };
    expect(resolveInitialCalendarMonth([], "Asia/Phnom_Penh", fallback)).toEqual(fallback);

    expect(
      resolveInitialCalendarMonth(
        [
          { id: "late", startsAt: "2026-06-10T08:00:00.000Z" },
          { id: "early", startsAt: "2026-05-14T08:00:00.000Z" },
        ],
        "Asia/Phnom_Penh",
        fallback,
      ),
    ).toEqual({ year: 2026, month: 4 });
  });
});

describe("lookbook theme registration", () => {
  test("registers lookbook in the Theme registry with multi-stop support, note, cover picture, and Song enabled", async () => {
    const { getTheme, hasTheme, listThemes } = await import("../index");
    expect(hasTheme("lookbook")).toBe(true);
    const theme = getTheme("lookbook");
    expect(theme).not.toBeNull();
    expect(theme?.id).toBe("lookbook");
    expect(theme?.name).toBe("Lookbook");
    expect(theme?.thumbnail).toBe("/themes/lookbook.png");
    expect(theme?.content.note).toBe(true);
    expect(theme?.content.planPhotos).toBe(false);
    expect(theme?.content.picture).not.toBe(false);
    expect(theme?.content.stops).toEqual({ label: "stop" });
    expect(theme?.content.song).toBe(true);
    expect(theme?.content.example.stops).toHaveLength(3);
    expect(listThemes().map((t) => t.id)).toContain("lookbook");
  });

  test("registers a 1200x630 OG image renderer for lookbook", async () => {
    const { getOgImageRenderer } = await import("../og-images");
    const renderer = getOgImageRenderer("lookbook");
    expect(typeof renderer).toBe("function");
  });
});
