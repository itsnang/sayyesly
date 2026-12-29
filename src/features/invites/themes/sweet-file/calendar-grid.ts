import { utcToZonedParts } from "@/lib/time";
import type { TimeSlot } from "../../types";
import { MONTHS, timeLabel } from "../shared/format";

export type CalendarMonthKey = {
  year: number;
  /** 0-based month (0 = January, 11 = December) */
  month: number;
};

export type SweetCalendarSlot = {
  id: string;
  startsAt: string;
  /** Formatted clock time in the Invite's timezone, e.g. "5:00 PM" */
  timeLabel: string;
  /** Compact handwritten cell label, e.g. "5pm" or "10:30am" */
  shortLabel: string;
};

export type SweetCalendarCell = {
  day: number;
  /** YYYY-MM-DD in the Invite's timezone */
  iso: string;
  isPast: boolean;
  isToday: boolean;
  slots: SweetCalendarSlot[];
  hasSlots: boolean;
  /** Deterministic index (0..3) picking a distinct organic hand-drawn oval path */
  ovalVariant: number;
};

export type SweetCalendarMonth = {
  year: number;
  month: number;
  monthLabel: string;
  /** 7-column week rows; leading and trailing empty squares are null */
  weeks: (SweetCalendarCell | null)[][];
};

const pad = (n: number) => String(n).padStart(2, "0");

function formatShortTime(hhmm: string): string {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  const hour12 = h % 12 || 12;
  const suffix = h < 12 ? "am" : "pm";
  return m === 0 ? `${hour12}${suffix}` : `${hour12}:${pad(m)}${suffix}`;
}

function monthOrder(key: CalendarMonthKey): number {
  return key.year * 12 + key.month;
}

/** Unique sorted months containing at least one offered Time slot in `timeZone`. */
export function offeredSlotMonths(timeSlots: readonly TimeSlot[], timeZone: string): CalendarMonthKey[] {
  const seen = new Map<number, CalendarMonthKey>();
  for (const slot of timeSlots) {
    const instant = new Date(slot.startsAt);
    if (Number.isNaN(instant.getTime())) continue;
    const { date } = utcToZonedParts(instant, timeZone);
    const [year = 0, monthNum = 1] = date.split("-").map(Number);
    const key: CalendarMonthKey = { year, month: monthNum - 1 };
    seen.set(monthOrder(key), key);
  }
  return [...seen.entries()].sort(([a], [b]) => a - b).map(([, key]) => key);
}

/** Earliest month that has an offered Time slot, or `fallback` when none are offered. */
export function resolveInitialCalendarMonth(
  timeSlots: readonly TimeSlot[],
  timeZone: string,
  fallback: CalendarMonthKey,
): CalendarMonthKey {
  const months = offeredSlotMonths(timeSlots, timeZone);
  return months[0] ?? fallback;
}

/**
 * Builds the hairline 7-column monthly calendar grid for `(year, month)` in
 * `timeZone`, attaching every offered Time slot to its local day cell.
 */
export function buildSweetCalendarMonth(input: {
  year: number;
  month: number;
  timeSlots: readonly TimeSlot[];
  timeZone: string;
  todayIso?: string;
}): SweetCalendarMonth {
  const { year, month, timeSlots, timeZone, todayIso } = input;
  const monthPrefix = `${year}-${pad(month + 1)}-`;

  const slotsByIso = new Map<string, { slot: SweetCalendarSlot; ms: number }[]>();
  for (const slot of timeSlots) {
    const instant = new Date(slot.startsAt);
    const ms = instant.getTime();
    if (Number.isNaN(ms)) continue;
    const zoned = utcToZonedParts(instant, timeZone);
    if (!zoned.date.startsWith(monthPrefix)) continue;

    const bucket = slotsByIso.get(zoned.date) ?? [];
    bucket.push({
      ms,
      slot: {
        id: slot.id,
        startsAt: slot.startsAt,
        timeLabel: timeLabel(zoned.time),
        shortLabel: formatShortTime(zoned.time),
      },
    });
    slotsByIso.set(zoned.date, bucket);
  }

  // Use UTC calendar math so the server/browser local timezone never shifts weekdays or month lengths.
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const flat: (SweetCalendarCell | null)[] = Array.from({ length: firstWeekday }, () => null);

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${monthPrefix}${pad(day)}`;
    const entries = slotsByIso.get(iso);
    const slots = entries ? [...entries].sort((a, b) => a.ms - b.ms).map((e) => e.slot) : [];
    flat.push({
      day,
      iso,
      isPast: todayIso ? iso < todayIso : false,
      isToday: todayIso ? iso === todayIso : false,
      slots,
      hasSlots: slots.length > 0,
      ovalVariant: (day * 3 + month) % 4,
    });
  }

  const remainder = flat.length % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) {
      flat.push(null);
    }
  }

  const weeks: (SweetCalendarCell | null)[][] = [];
  for (let i = 0; i < flat.length; i += 7) {
    weeks.push(flat.slice(i, i + 7));
  }

  return {
    year,
    month,
    monthLabel: `${MONTHS[month] ?? ""} ${year}`.trim(),
    weeks,
  };
}
