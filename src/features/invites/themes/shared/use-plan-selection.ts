"use client";

import { useState } from "react";
import { TimeChoiceKind } from "../../enums";
import type { PublicInvite } from "../../types";
import type { PlanChoice } from "../../hooks/use-invite-answer";

/** How many months ahead the Recipient can page the calendar. */
const MONTHS_AHEAD = 2;

type Selection = { slotId: string | null; date: string | null; time: string | null };

const pad = (n: number) => String(n).padStart(2, "0");

/** `YYYY-MM-DD` for a year, 0-based month and day. */
export const isoDate = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

/** Current year, 0-based month, day and 24-hour `HH:mm` clock in the Invite's time zone. */
function nowIn(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")) - 1,
    day: Number(get("day")),
    time: `${get("hour").padStart(2, "0")}:${get("minute").padStart(2, "0")}`,
  };
}

/**
 * What the Recipient has picked on the Plan screen: one of the Creator's Time
 * slots, or (with Custom time) their own date and time, tapped from the
 * suggestions or typed as "another time". Picking a slot clears a custom pick
 * and vice versa. `choice` is set once the pick is complete.
 */
export function usePlanSelection(invite: PublicInvite) {
  const [sel, setSel] = useState<Selection>({ slotId: null, date: null, time: null });
  const [monthOffset, setMonthOffset] = useState(0);
  // What's typed in the "another time" box, kept apart so tapping a suggestion can empty it.
  const [otherTime, setOtherTime] = useState("");

  const setCustomTime = (value: string | null) =>
    setSel((prev) => ({ slotId: null, date: prev.slotId ? null : prev.date, time: value }));

  const now = nowIn(invite.timezone);
  const todayIso = isoDate(now.year, now.month, now.day);
  const viewMonth = (now.month + monthOffset) % 12;
  const viewYear = now.year + Math.floor((now.month + monthOffset) / 12);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const isTodaySelected = sel.date === todayIso;
  /** True when `hhmm` (`HH:mm`) has already passed on today's date in the Invite's time zone. */
  const isTimePast = (hhmm: string) => isTodaySelected && hhmm <= now.time;
  const minTime = isTodaySelected ? now.time : undefined;
  const otherTimePast = isTodaySelected && otherTime !== "" && otherTime <= now.time;

  const choice: PlanChoice | null = sel.slotId
    ? { kind: TimeChoiceKind.Slot, timeSlotId: sel.slotId }
    : sel.date && sel.time
      ? { kind: TimeChoiceKind.Custom, date: sel.date, time: sel.time }
      : null;

  return {
    slotId: sel.slotId,
    date: sel.date,
    time: sel.time,
    slot: invite.timeSlots.find((s) => s.id === sel.slotId) ?? null,
    choice,
    isTimePast,
    minTime,
    otherTimePast,
    pickSlot: (id: string) => setSel({ slotId: id, date: null, time: null }),
    pickDate: (iso: string) => {
      const movingToTodayWithPastTime = iso === todayIso && sel.time !== null && sel.time <= now.time;
      if (movingToTodayWithPastTime) setOtherTime("");
      setSel((prev) => {
        if (prev.slotId) return { slotId: null, date: iso, time: null };
        if (iso === todayIso && prev.time !== null && prev.time <= now.time) {
          return { slotId: null, date: iso, time: null };
        }
        // If they typed a time while today was selected (rejected as past), restore it on a future day.
        if (iso !== todayIso && prev.time === null && otherTime !== "") {
          return { slotId: null, date: iso, time: otherTime };
        }
        return { slotId: null, date: iso, time: prev.time };
      });
    },
    /** A suggested time was tapped: it replaces anything typed in "another time". */
    pickTime: (value: string) => {
      if (isTimePast(value)) return;
      setOtherTime("");
      setCustomTime(value);
    },
    otherTime,
    /** "Another time" was typed (empty or already-passed today clears the picked time). */
    typeOtherTime: (value: string) => {
      setOtherTime(value);
      const valid = value && !isTimePast(value);
      setCustomTime(valid ? value : null);
    },
    calendar: {
      year: viewYear,
      month: viewMonth,
      todayIso,
      /** Leading nulls pad the first week to its weekday; then each day of the month. */
      cells: [
        ...Array.from({ length: firstWeekday }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
      ] as (number | null)[],
      canGoBack: monthOffset > 0,
      canGoForward: monthOffset < MONTHS_AHEAD,
      page: (delta: number) => setMonthOffset((o) => o + delta),
    },
  };
}

/** What `usePlanSelection` returns: the pick so far, the calendar, and the ways to change them. */
export type PlanSelection = ReturnType<typeof usePlanSelection>;
