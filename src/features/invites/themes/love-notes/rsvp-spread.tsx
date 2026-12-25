"use client";

import type { PublicInvite } from "../../types";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { isoDate, type PlanSelection } from "../shared/use-plan-selection";
import { HeartDateCircle } from "./ornaments";
import { COLORS } from "./palette";

const DAY_HEADERS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

type RsvpSpreadProps = {
  invite: PublicInvite;
  selection: PlanSelection;
  note: string;
  onNoteChange: (value: string) => void;
  busy: boolean;
  error: string | null;
  onYes: () => void;
  onMaybeLater: () => void;
};

function selectionSummary(selection: PlanSelection, timezone: string): string {
  if (selection.slot) {
    const w = formatInZone(selection.slot.startsAt, timezone);
    return `${w.weekday}, ${w.date} at ${w.time}`.toLowerCase();
  }
  if (selection.date && selection.time) {
    const { month, day, weekday } = parseIsoDate(selection.date);
    return `${WEEKDAYS[weekday]}, ${MONTHS[month]} ${day} at ${timeLabel(selection.time)}`.toLowerCase();
  }
  if (selection.date) return "and a time?";
  if (selection.time) return "and a day?";
  return "";
}

/**
 * Bottom section: clean crimson-header calendar where tapping a day circles it
 * in a hand-drawn red heart, simple time chips, pen note line, and Yes / Maybe later.
 */
export function RsvpSpread({
  invite,
  selection,
  note,
  onNoteChange,
  busy,
  error,
  onYes,
  onMaybeLater,
}: RsvpSpreadProps) {
  const { calendar } = selection;
  const summary = selectionSummary(selection, invite.timezone);

  return (
    <section style={{ marginTop: 40 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "var(--ln-print)", fontSize: 10.5, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.inkSoft }}>
          when
        </div>
        <h2 style={{ margin: "6px 0 0", fontFamily: "var(--ln-marker)", fontWeight: 400, fontSize: "clamp(28px, 8vw, 34px)", color: COLORS.burgundyDeep }}>
          pick a day
        </h2>
        <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-print)", fontSize: 11, letterSpacing: "0.06em", color: COLORS.inkSoft }}>
          {timezoneLabel(invite.timezone)}
        </p>
      </div>

      {invite.timeSlots.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 22 }}>
          {invite.timeSlots.map((slot) => {
            const w = formatInZone(slot.startsAt, invite.timezone);
            const selected = selection.slotId === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selection.pickSlot(slot.id)}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  borderRadius: 4,
                  border: selected ? `1.5px solid ${COLORS.burgundyBright}` : `1px solid ${COLORS.border}`,
                  background: selected ? "rgba(140, 26, 40, 0.06)" : "#fffdf9",
                  color: COLORS.ink,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer",
                  fontFamily: "var(--ln-print)",
                  fontSize: 13.5,
                  fontWeight: selected ? 600 : 400,
                }}
              >
                <span>
                  {w.weekday}, {w.date} · {w.time}
                </span>
                <span aria-hidden="true" style={{ color: selected ? COLORS.burgundyBright : COLORS.inkFaint }}>
                  {selected ? "♥" : "♡"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {invite.allowCustomTime && (
        <div style={{ marginTop: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <button
              type="button"
              aria-label="Previous month"
              disabled={!calendar.canGoBack}
              onClick={() => calendar.page(-1)}
              style={{
                background: "none",
                border: "none",
                padding: "4px 10px",
                fontSize: 20,
                color: COLORS.burgundy,
                cursor: calendar.canGoBack ? "pointer" : "default",
                visibility: calendar.canGoBack ? "visible" : "hidden",
              }}
            >
              ‹
            </button>
            <span style={{ fontFamily: "var(--ln-print)", fontWeight: 600, fontSize: 12.5, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.burgundyDeep }}>
              {MONTHS[calendar.month]} {calendar.year}
            </span>
            <button
              type="button"
              aria-label="Next month"
              disabled={!calendar.canGoForward}
              onClick={() => calendar.page(1)}
              style={{
                background: "none",
                border: "none",
                padding: "4px 10px",
                fontSize: 20,
                color: COLORS.burgundy,
                cursor: calendar.canGoForward ? "pointer" : "default",
                visibility: calendar.canGoForward ? "visible" : "hidden",
              }}
            >
              ›
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              border: `1px solid ${COLORS.border}`,
              background: "#fffdf9",
              boxShadow: "0 8px 22px rgba(74, 14, 22, 0.06)",
            }}
          >
            {DAY_HEADERS.map((d) => (
              <div
                key={d}
                style={{
                  textAlign: "center",
                  padding: "7px 2px",
                  fontFamily: "var(--ln-print)",
                  fontSize: 9.5,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: COLORS.creamText,
                  background: COLORS.burgundy,
                }}
              >
                {d}
              </div>
            ))}

            {calendar.cells.map((day, idx) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${idx}`}
                    style={{ height: 38, borderRight: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}`, background: "rgba(238, 229, 216, 0.22)" }}
                  />
                );
              }
              const iso = isoDate(calendar.year, calendar.month, day);
              const past = iso < calendar.todayIso;
              const today = iso === calendar.todayIso;
              const selected = selection.date === iso;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={past}
                  aria-pressed={selected}
                  aria-label={`${MONTHS[calendar.month]} ${day}`}
                  onClick={() => selection.pickDate(iso)}
                  style={{
                    position: "relative",
                    height: 38,
                    border: "none",
                    borderRight: `1px solid ${COLORS.border}`,
                    borderBottom: `1px solid ${COLORS.border}`,
                    background: "transparent",
                    fontFamily: "var(--ln-print)",
                    fontSize: 13,
                    fontWeight: selected ? 600 : 400,
                    color: past ? COLORS.inkFaint : selected ? COLORS.burgundyBright : COLORS.ink,
                    cursor: past ? "default" : "pointer",
                    textDecoration: today ? "underline" : undefined,
                    textUnderlineOffset: 3,
                    padding: 0,
                  }}
                >
                  {day}
                  {selected && <HeartDateCircle color={COLORS.burgundyBright} />}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 18 }}>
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
                  style={{
                    padding: "7px 12px",
                    borderRadius: 4,
                    border: selected ? `1.5px solid ${COLORS.burgundy}` : `1px solid ${COLORS.border}`,
                    background: selected ? COLORS.burgundy : "#fffdf9",
                    color: past ? COLORS.inkFaint : selected ? COLORS.creamText : COLORS.ink,
                    fontFamily: "var(--ln-print)",
                    fontSize: 12.5,
                    fontWeight: selected ? 600 : 400,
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

          <label style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14, fontFamily: "var(--ln-pen)", fontSize: 22, color: COLORS.inkSoft }}>
            <span>or another time</span>
            <input
              type="time"
              min={selection.minTime}
              value={selection.otherTime}
              onChange={(e) => selection.typeOtherTime(e.target.value)}
              style={{
                fontFamily: "var(--ln-print)",
                fontSize: 12.5,
                color: COLORS.ink,
                background: "#fffdf9",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 4,
                padding: "4px 8px",
              }}
            />
          </label>

          {selection.otherTimePast && (
            <p role="status" style={{ marginTop: 6, textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 12, color: COLORS.burgundyBright }}>
              That time has already passed today.
            </p>
          )}
        </div>
      )}

      {summary && (
        <p style={{ margin: "18px 0 0", textAlign: "center", fontFamily: "var(--ln-pen)", fontSize: 25, color: COLORS.burgundyBright }}>
          {summary}
        </p>
      )}

      <div style={{ marginTop: 20 }}>
        <input
          id="ln-reply-note"
          type="text"
          maxLength={400}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="write a note back (optional)"
          aria-label="Write a note back (optional)"
          style={{
            width: "100%",
            border: "none",
            borderBottom: `1px dashed ${COLORS.border}`,
            background: "transparent",
            padding: "8px 4px",
            fontFamily: "var(--ln-pen)",
            fontSize: 24,
            color: COLORS.ink,
            textAlign: "center",
            outline: "none",
          }}
        />
      </div>

      {error && (
        <p role="alert" style={{ marginTop: 10, textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 13, color: COLORS.burgundyBright }}>
          {error}
        </p>
      )}

      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          disabled={!selection.choice || busy}
          onClick={onYes}
          style={{
            width: "min(300px, 100%)",
            padding: "13px 22px",
            borderRadius: 999,
            border: "none",
            background: selection.choice ? COLORS.burgundy : "#c7b2b4",
            color: COLORS.creamText,
            fontFamily: "var(--ln-marker)",
            fontSize: 20,
            cursor: selection.choice && !busy ? "pointer" : "not-allowed",
            boxShadow: selection.choice ? "0 10px 22px rgba(74, 14, 22, 0.22)" : "none",
          }}
        >
          {busy ? "sending…" : "yes, be my valentine"}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onMaybeLater}
          style={{
            background: "none",
            border: "none",
            color: COLORS.inkSoft,
            fontFamily: "var(--ln-pen)",
            fontSize: 22,
            cursor: busy ? "not-allowed" : "pointer",
            textDecoration: "underline",
            textUnderlineOffset: 4,
          }}
        >
          maybe another time
        </button>
      </div>
    </section>
  );
}
