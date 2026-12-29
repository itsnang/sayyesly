"use client";

import Image from "next/image";
import { useId, useMemo, useState } from "react";
import type { PublicInvite } from "../../types";
import { NOTE_MAX_LENGTH } from "../../utils/answer";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { type PlanSelection } from "../shared/use-plan-selection";
import {
  buildSweetCalendarMonth,
  offeredSlotMonths,
  resolveInitialCalendarMonth,
  type CalendarMonthKey,
} from "./calendar-grid";
import { HandDrawnOval } from "./ornaments";
import { COLORS, FONT } from "./palette";

const WEEKDAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

type CalendarRsvpProps = {
  invite: PublicInvite;
  selection: PlanSelection;
  note: string;
  onNoteChange: (value: string) => void;
  busy: boolean;
  error: string | null;
  onYes: () => void;
  onMaybeLater: () => void;
};

function selectionSummary(selection: PlanSelection, invite: PublicInvite): string {
  if (selection.slot) {
    const w = formatInZone(selection.slot.startsAt, invite.timezone);
    return `${w.weekday}, ${w.date} · ${w.time}`.toLowerCase();
  }
  if (selection.date && selection.time) {
    const { month, day, weekday } = parseIsoDate(selection.date);
    return `${WEEKDAYS[weekday]}, ${MONTHS[month]} ${day} · ${timeLabel(selection.time)}`.toLowerCase();
  }
  if (selection.date) return "pick a time below";
  if (selection.time) return "circle a date above";
  if (invite.timeSlots.length > 0 && !invite.allowCustomTime) return "tap a circled date above";
  if (invite.timeSlots.length > 0) return "tap a circled date or pick your own";
  return "tap a date to circle it";
}

/**
 * Section 3 — Faithful recreation of Reference #2:
 * Warm linen-cream (#EAE3D2) calendar spread featuring crimson brush-script
 * (#8C1B24) title, centered rounded madeleines hero print, crisp horizontal
 * hairline monthly date grid, crimson handwritten date labels, imperfect
 * hand-drawn black charcoal ovals circling offered/selected Time slots, and
 * calm editorial `count me in` / `maybe later` actions.
 */
export function CalendarRsvp({
  invite,
  selection,
  note,
  onNoteChange,
  busy,
  error,
  onYes,
  onMaybeLater,
}: CalendarRsvpProps) {
  const noteId = useId();
  const slotMonths = useMemo(
    () => offeredSlotMonths(invite.timeSlots, invite.timezone),
    [invite.timeSlots, invite.timezone],
  );

  // When only offered slots exist (no Custom time), page across the months that have slots;
  // when Custom time is enabled, follow `usePlanSelection`'s calendar month pager.
  const initialSlotMonth = useMemo(
    () =>
      resolveInitialCalendarMonth(invite.timeSlots, invite.timezone, {
        year: selection.calendar.year,
        month: selection.calendar.month,
      }),
    [invite.timeSlots, invite.timezone, selection.calendar.year, selection.calendar.month],
  );
  const [slotMonthIndex, setSlotMonthIndex] = useState(0);
  const [drawTick, setDrawTick] = useState(0);

  const clampedSlotMonthIdx = Math.min(slotMonthIndex, Math.max(0, slotMonths.length - 1));
  const activeMonth: CalendarMonthKey = invite.allowCustomTime
    ? { year: selection.calendar.year, month: selection.calendar.month }
    : (slotMonths[clampedSlotMonthIdx] ?? initialSlotMonth);

  const canGoBack = invite.allowCustomTime ? selection.calendar.canGoBack : clampedSlotMonthIdx > 0;
  const canGoForward = invite.allowCustomTime
    ? selection.calendar.canGoForward
    : clampedSlotMonthIdx < slotMonths.length - 1;

  const pageMonth = (delta: number) => {
    if (invite.allowCustomTime) {
      selection.calendar.page(delta);
    } else {
      setSlotMonthIndex((idx) => Math.max(0, Math.min(slotMonths.length - 1, idx + delta)));
    }
  };

  const monthGrid = useMemo(
    () =>
      buildSweetCalendarMonth({
        year: activeMonth.year,
        month: activeMonth.month,
        timeSlots: invite.timeSlots,
        timeZone: invite.timezone,
        todayIso: selection.calendar.todayIso,
      }),
    [activeMonth.year, activeMonth.month, invite.timeSlots, invite.timezone, selection.calendar.todayIso],
  );

  // When a circled offered day is selected and has multiple slots, show them cleanly below the grid.
  const selectedSlotDay = useMemo(() => {
    if (!selection.slotId) return null;
    for (const week of monthGrid.weeks) {
      for (const cell of week) {
        if (cell && cell.slots.some((s) => s.id === selection.slotId)) {
          return cell;
        }
      }
    }
    return null;
  }, [monthGrid.weeks, selection.slotId]);

  const headerTitle = invite.plan.title?.trim() || "Save the Date";
  const ready = Boolean(selection.choice) && !busy;

  return (
    <section
      id="sweet-file-calendar"
      aria-label="Calendar and answer"
      style={{
        width: "100%",
        backgroundColor: COLORS.linen,
        backgroundImage: GRAIN,
        padding: "46px 18px 64px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: "min(440px, 100%)" }}>
        {/* Crimson brush-script title (exact Ref #2) */}
        <h2
          style={{
            margin: 0,
            textAlign: "center",
            fontFamily: FONT.script,
            fontWeight: 700,
            fontSize: "clamp(44px, 11.5vw, 56px)",
            lineHeight: 0.96,
            color: COLORS.crimson,
            textWrap: "balance",
          }}
        >
          {headerTitle}
        </h2>

        {/* Centered rounded hand-drawn madeleines hero print (exact Ref #2) */}
        <div
          style={{
            position: "relative",
            width: "min(372px, 100%)",
            aspectRatio: "16 / 10",
            margin: "22px auto 0",
            borderRadius: 10,
            overflow: "hidden",
            boxShadow: "0 10px 24px rgba(31, 29, 27, 0.14)",
            backgroundColor: "#E3DAC8",
          }}
        >
          <Image
            src="/themes/sweet-file/madeleines-tray.png"
            alt="Hand-drawn madeleines on parchment baking tray"
            fill
            sizes="(max-width: 440px) 92vw, 372px"
            draggable={false}
            style={{ objectFit: "cover", display: "block" }}
          />
        </div>

        {/* Monthly Calendar Header */}
        <div
          style={{
            marginTop: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <button
            type="button"
            aria-label="Previous month"
            disabled={!canGoBack}
            onClick={() => pageMonth(-1)}
            className="sf-focus"
            style={{
              background: "none",
              border: "none",
              padding: "4px 10px",
              fontSize: 18,
              color: COLORS.ink,
              cursor: canGoBack ? "pointer" : "default",
              visibility: canGoBack ? "visible" : "hidden",
            }}
          >
            ‹
          </button>

          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontFamily: FONT.label,
                fontWeight: 700,
                fontSize: 12.5,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: COLORS.ink,
              }}
            >
              {monthGrid.monthLabel}
            </div>
            <div
              style={{
                marginTop: 3,
                fontFamily: FONT.typewriter,
                fontSize: 10.5,
                letterSpacing: "0.04em",
                color: COLORS.inkSoft,
              }}
            >
              {timezoneLabel(invite.timezone)}
            </div>
          </div>

          <button
            type="button"
            aria-label="Next month"
            disabled={!canGoForward}
            onClick={() => pageMonth(1)}
            className="sf-focus"
            style={{
              background: "none",
              border: "none",
              padding: "4px 10px",
              fontSize: 18,
              color: COLORS.ink,
              cursor: canGoForward ? "pointer" : "default",
              visibility: canGoForward ? "visible" : "hidden",
            }}
          >
            ›
          </button>
        </div>

        {/* Weekday initials row */}
        <div
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            paddingBottom: 6,
          }}
        >
          {WEEKDAY_INITIALS.map((label, i) => (
            <span
              key={i}
              style={{
                fontFamily: FONT.label,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: COLORS.inkMuted,
                paddingLeft: 4,
              }}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Hairline Horizontal-Rule Monthly Grid (exact Ref #2 structure) */}
        <div
          style={{
            borderBottom: `1px solid ${COLORS.hairlineCalendar}`,
          }}
        >
          {monthGrid.weeks.map((week, wIdx) => (
            <div
              key={`${monthGrid.year}-${monthGrid.month}-w${wIdx}`}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                borderTop: `1px solid ${COLORS.hairlineCalendar}`,
              }}
            >
              {week.map((cell, dIdx) => {
                if (!cell) {
                  return <div key={`empty-${wIdx}-${dIdx}`} style={{ minHeight: 54 }} />;
                }

                const isOffered = cell.hasSlots;
                const isSelectedSlotDay =
                  isOffered && selection.slotId !== null && cell.slots.some((s) => s.id === selection.slotId);
                const isSelectedCustomDay =
                  invite.allowCustomTime && selection.slotId === null && selection.date === cell.iso;
                const isSelected = isSelectedSlotDay || isSelectedCustomDay;

                const clickable = isOffered || (invite.allowCustomTime && !cell.isPast);
                const showOval = isOffered || isSelectedCustomDay;

                const cellCaption = isOffered
                  ? cell.slots.length === 1
                    ? cell.slots[0]?.shortLabel
                    : `${cell.slots[0]?.shortLabel}+`
                  : isSelectedCustomDay && selection.time
                    ? timeLabel(selection.time).replace(" ", "").toLowerCase()
                    : null;

                const handleTap = () => {
                  if (!clickable) return;
                  setDrawTick((n) => n + 1);
                  if (isOffered && cell.slots[0]) {
                    const alreadyOnDay = cell.slots.find((s) => s.id === selection.slotId);
                    selection.pickSlot(alreadyOnDay ? alreadyOnDay.id : cell.slots[0].id);
                  } else if (invite.allowCustomTime && !cell.isPast) {
                    selection.pickDate(cell.iso);
                  }
                };

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={!clickable}
                    aria-pressed={isSelected}
                    aria-label={
                      isOffered
                        ? `${MONTHS[monthGrid.month]} ${cell.day}, ${cell.slots.map((s) => s.timeLabel).join(" or ")}`
                        : `${MONTHS[monthGrid.month]} ${cell.day}`
                    }
                    onClick={handleTap}
                    className={clickable ? "sf-day-btn sf-focus" : undefined}
                    style={{
                      position: "relative",
                      minHeight: 54,
                      padding: "4px 2px 6px 4px",
                      border: "none",
                      background: "transparent",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      justifyContent: "flex-start",
                      cursor: clickable ? "pointer" : "default",
                      WebkitTapHighlightColor: "transparent",
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT.label,
                        fontSize: 10.5,
                        fontWeight: isSelected || isOffered ? 700 : 400,
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1.2,
                        color: !clickable
                          ? "rgba(89, 83, 76, 0.42)"
                          : isSelected
                            ? COLORS.crimson
                            : COLORS.ink,
                        textDecoration: cell.isToday ? "underline" : undefined,
                        textUnderlineOffset: 2,
                      }}
                    >
                      {cell.day}
                    </span>

                    {cellCaption && (
                      <span
                        style={{
                          marginTop: 2,
                          width: "100%",
                          textAlign: "center",
                          fontFamily: FONT.script,
                          fontWeight: 700,
                          fontSize: 13.5,
                          lineHeight: 1,
                          color: COLORS.crimson,
                          transform: "rotate(-3deg)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {cellCaption}
                      </span>
                    )}

                    {showOval && (
                      <HandDrawnOval
                        key={isSelected ? `${cell.iso}-${drawTick}` : cell.iso}
                        variant={cell.ovalVariant}
                        selected={isSelected}
                        animate={isSelected}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Same-day multiple offered Time slots picker */}
        {selectedSlotDay && selectedSlotDay.slots.length > 1 && (
          <div style={{ marginTop: 18 }}>
            <p
              style={{
                margin: "0 0 8px",
                textAlign: "center",
                fontFamily: FONT.typewriter,
                fontSize: 11.5,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: COLORS.inkSoft,
              }}
            >
              times on {MONTHS[monthGrid.month]} {selectedSlotDay.day}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
              {selectedSlotDay.slots.map((slot) => {
                const active = selection.slotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selection.pickSlot(slot.id)}
                    className="sf-focus"
                    style={{
                      padding: "7px 14px",
                      borderRadius: 999,
                      border: `1.5px solid ${active ? COLORS.ink : COLORS.hairline}`,
                      backgroundColor: active ? COLORS.ink : COLORS.cardWhite,
                      color: active ? COLORS.linen : COLORS.ink,
                      fontFamily: FONT.typewriter,
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {slot.timeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Offered Time slots spanning multiple months: quick month jump pills if >1 month */}
        {!invite.allowCustomTime && slotMonths.length > 1 && (
          <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
            {slotMonths.map((m, idx) => {
              const active = idx === clampedSlotMonthIdx;
              return (
                <button
                  key={`${m.year}-${m.month}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSlotMonthIndex(idx)}
                  className="sf-focus"
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    border: `1px solid ${active ? COLORS.crimson : COLORS.hairline}`,
                    backgroundColor: active ? COLORS.crimsonSoft : "transparent",
                    color: active ? COLORS.crimson : COLORS.inkSoft,
                    fontFamily: FONT.typewriter,
                    fontSize: 11,
                    fontWeight: active ? 700 : 400,
                    cursor: "pointer",
                  }}
                >
                  {MONTHS[m.month]?.slice(0, 3)} {m.year}
                </button>
              );
            })}
          </div>
        )}

        {/* Custom time Part-of-day pills & manual time input */}
        {invite.allowCustomTime && (
          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 7 }}>
              {timesFor(invite.timeOfDay).map((t) => {
                const past = selection.isTimePast(t);
                const selected = !selection.slotId && selection.time === t;
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={past}
                    aria-pressed={selected}
                    onClick={() => selection.pickTime(t)}
                    className="sf-focus"
                    style={{
                      padding: "6px 12px",
                      borderRadius: 999,
                      border: `1.25px solid ${selected ? COLORS.ink : COLORS.hairline}`,
                      backgroundColor: selected ? COLORS.ink : COLORS.cardWhite,
                      color: past ? COLORS.inkMuted : selected ? COLORS.linen : COLORS.ink,
                      fontFamily: FONT.typewriter,
                      fontSize: 12,
                      fontWeight: selected ? 700 : 400,
                      fontVariantNumeric: "tabular-nums",
                      cursor: past ? "not-allowed" : "pointer",
                      textDecoration: past ? "line-through" : undefined,
                      opacity: past ? 0.5 : 1,
                    }}
                  >
                    {timeLabel(t)}
                  </button>
                );
              })}
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginTop: 12,
                fontFamily: FONT.typewriter,
                fontSize: 12,
                color: COLORS.inkSoft,
              }}
            >
              <span>or another time</span>
              <input
                type="time"
                min={selection.minTime}
                value={selection.otherTime}
                onChange={(e) => selection.typeOtherTime(e.target.value)}
                className="sf-focus"
                style={{
                  fontFamily: FONT.typewriter,
                  fontSize: 12.5,
                  color: COLORS.ink,
                  backgroundColor: COLORS.cardWhite,
                  border: `1px solid ${COLORS.hairline}`,
                  borderRadius: 4,
                  padding: "3px 7px",
                }}
              />
            </label>

            {selection.otherTimePast && (
              <p
                role="status"
                style={{
                  margin: "6px 0 0",
                  textAlign: "center",
                  fontFamily: FONT.typewriter,
                  fontSize: 11.5,
                  color: COLORS.crimson,
                }}
              >
                That time has already passed today.
              </p>
            )}
          </div>
        )}

        {/* Live selection summary in crimson script */}
        <p
          aria-live="polite"
          style={{
            margin: "22px 0 0",
            textAlign: "center",
            fontFamily: FONT.script,
            fontWeight: 700,
            fontSize: 27,
            lineHeight: 1.1,
            color: selection.choice ? COLORS.crimson : COLORS.inkSoft,
            minHeight: 30,
          }}
        >
          {selectionSummary(selection, invite)}
        </p>

        {/* Optional short note back */}
        <div style={{ marginTop: 16 }}>
          <label htmlFor={noteId} className="sr-only">
            Leave a note (optional)
          </label>
          <input
            id={noteId}
            type="text"
            maxLength={NOTE_MAX_LENGTH}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="write a note back (optional)"
            className="sf-focus"
            style={{
              width: "100%",
              border: "none",
              borderBottom: `1px solid ${COLORS.hairline}`,
              backgroundColor: "transparent",
              padding: "8px 4px",
              textAlign: "center",
              fontFamily: FONT.typewriter,
              fontSize: 13,
              color: COLORS.ink,
              outline: "none",
            }}
          />
        </div>

        {error && (
          <p
            role="alert"
            style={{
              margin: "12px 0 0",
              textAlign: "center",
              fontFamily: FONT.typewriter,
              fontSize: 12.5,
              color: COLORS.crimson,
            }}
          >
            {error}
          </p>
        )}

        {/* Calm editorial actions: count me in / maybe later */}
        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <button
            type="button"
            disabled={!ready}
            onClick={onYes}
            className={ready ? "sf-cta sf-focus" : "sf-focus"}
            style={{
              width: "100%",
              padding: "14px 20px",
              borderRadius: 4,
              border: `1.5px solid ${COLORS.ink}`,
              backgroundColor: ready ? COLORS.ink : "rgba(31, 29, 27, 0.2)",
              color: ready ? COLORS.linen : "rgba(31, 29, 27, 0.55)",
              fontFamily: FONT.typewriter,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "lowercase",
              cursor: ready ? "pointer" : "not-allowed",
              boxShadow: ready ? "0 8px 20px rgba(31, 29, 27, 0.16)" : "none",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {busy ? "sending…" : "count me in"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onMaybeLater}
            className="sf-focus"
            style={{
              background: "none",
              border: "none",
              padding: "6px 10px",
              fontFamily: FONT.typewriter,
              fontSize: 12.5,
              color: COLORS.inkSoft,
              textDecoration: "underline",
              textUnderlineOffset: 4,
              cursor: busy ? "not-allowed" : "pointer",
            }}
          >
            maybe later
          </button>
        </div>
      </div>
    </section>
  );
}
