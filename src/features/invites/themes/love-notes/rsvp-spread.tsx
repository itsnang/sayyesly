"use client";

import type { PublicInvite } from "../../types";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { isoDate, type PlanSelection } from "../shared/use-plan-selection";
import { HeartDateCircle, Rosebud } from "./ornaments";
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
    return `${w.weekday}, ${w.date} at ${w.time}`;
  }
  if (selection.date && selection.time) {
    const { month, day, weekday } = parseIsoDate(selection.date);
    return `${WEEKDAYS[weekday]}, ${MONTHS[month]} ${day} at ${timeLabel(selection.time)}`;
  }
  if (selection.date) return "Now pick a time below ♥";
  if (selection.time) return "Now pick a day on the calendar ♥";
  return "";
}

/**
 * Spread 3: Cream RSVP page with a lined calendar grid where tapping a day
 * circles it in a hand-drawn red heart, Time slots & Custom time with timezone
 * label and disabled past times today, optional note, and Yes / Maybe later.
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
    <article
      style={{
        backgroundColor: COLORS.cream,
        backgroundImage: GRAIN,
        color: COLORS.ink,
        borderRadius: 4,
        padding: "24px 20px 26px",
        boxShadow: "0 18px 42px rgba(24, 3, 7, 0.42)",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Rosebud width={46} />
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: "var(--ln-mono)",
            fontSize: 11,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
          }}
        >
          save the date
        </div>
        <h2
          style={{
            margin: "6px 0 0",
            fontFamily: "var(--ln-serif)",
            fontWeight: 600,
            fontSize: "clamp(26px, 7.2vw, 32px)",
            lineHeight: 1.12,
            color: COLORS.burgundyDeep,
          }}
        >
          when works for you?
        </h2>
        <p
          style={{
            margin: "6px 0 0",
            fontFamily: "var(--ln-mono)",
            fontSize: 11.5,
            color: COLORS.inkSoft,
          }}
        >
          times in {timezoneLabel(invite.timezone)}
        </p>
      </div>

      {/* Creator's preset Time slots */}
      {invite.timeSlots.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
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
                  borderRadius: 8,
                  border: selected ? `2px solid ${COLORS.burgundyBright}` : `1px solid ${COLORS.border}`,
                  background: selected ? "rgba(125, 20, 33, 0.08)" : "#ffffff",
                  color: COLORS.ink,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  cursor: "pointer",
                  fontFamily: "var(--ln-sans)",
                  fontSize: 14,
                  fontWeight: selected ? 600 : 500,
                }}
              >
                <span>
                  {w.weekday}, {w.date} · {w.time}
                </span>
                <span aria-hidden="true" style={{ color: selected ? COLORS.burgundyBright : COLORS.inkFaint, fontSize: 16 }}>
                  {selected ? "♥" : "♡"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Heart-circled Calendar + Time choices (when Custom time is allowed) */}
      {invite.allowCustomTime && (
        <div style={{ marginTop: invite.timeSlots.length > 0 ? 22 : 18 }}>
          {invite.timeSlots.length > 0 && (
            <p
              style={{
                textAlign: "center",
                fontFamily: "var(--ln-serif)",
                fontStyle: "italic",
                fontSize: 16,
                color: COLORS.inkSoft,
                margin: "0 0 12px",
              }}
            >
              or pick another day:
            </p>
          )}

          {/* Month pager */}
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
                fontSize: 22,
                color: COLORS.burgundy,
                cursor: calendar.canGoBack ? "pointer" : "default",
                visibility: calendar.canGoBack ? "visible" : "hidden",
              }}
            >
              ‹
            </button>
            <span
              style={{
                fontFamily: "var(--ln-serif)",
                fontWeight: 600,
                fontSize: 20,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: COLORS.burgundyDeep,
              }}
            >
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
                fontSize: 22,
                color: COLORS.burgundy,
                cursor: calendar.canGoForward ? "pointer" : "default",
                visibility: calendar.canGoForward ? "visible" : "hidden",
              }}
            >
              ›
            </button>
          </div>

          {/* Crisp lined 7-column calendar grid with crimson weekday header bar */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
              borderRadius: 6,
              overflow: "hidden",
              border: `1px solid ${COLORS.border}`,
              background: "#fffdf9",
              boxShadow: "0 6px 18px rgba(89, 17, 27, 0.08)",
            }}
          >
            {DAY_HEADERS.map((d) => (
              <div
                key={d}
                style={{
                  textAlign: "center",
                  padding: "7px 2px",
                  fontFamily: "var(--ln-mono)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  color: COLORS.creamText,
                  background: COLORS.burgundyBright,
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
                    style={{
                      height: 38,
                      borderRight: `1px solid ${COLORS.border}`,
                      borderBottom: `1px solid ${COLORS.border}`,
                      background: "rgba(238, 229, 216, 0.35)",
                    }}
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
                    fontFamily: "var(--ln-sans)",
                    fontSize: 13.5,
                    fontWeight: selected ? 700 : 500,
                    color: past ? COLORS.inkFaint : selected ? COLORS.burgundyBright : COLORS.ink,
                    cursor: past ? "default" : "pointer",
                    textDecoration: today ? "underline" : undefined,
                    textUnderlineOffset: 3,
                    padding: 0,
                  }}
                >
                  {day}
                  {selected && <HeartDateCircle />}
                </button>
              );
            })}
          </div>

          {/* Suggested times for the Invite's timeOfDay */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 16 }}>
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
                    padding: "8px 13px",
                    borderRadius: 999,
                    border: selected ? `1.5px solid ${COLORS.burgundyBright}` : `1px solid ${COLORS.border}`,
                    background: selected ? COLORS.burgundy : "#ffffff",
                    color: past ? COLORS.inkFaint : selected ? COLORS.creamText : COLORS.ink,
                    fontFamily: "var(--ln-sans)",
                    fontSize: 13,
                    fontWeight: selected ? 600 : 500,
                    cursor: past ? "not-allowed" : "pointer",
                    textDecoration: past ? "line-through" : undefined,
                    opacity: past ? 0.6 : 1,
                  }}
                >
                  {timeLabel(t)}
                </button>
              );
            })}
          </div>

          {/* Custom "another time" input */}
          <label
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              marginTop: 14,
              fontFamily: "var(--ln-sans)",
              fontSize: 13,
              color: COLORS.inkSoft,
            }}
          >
            <span>or another time</span>
            <input
              type="time"
              min={selection.minTime}
              value={selection.otherTime}
              onChange={(e) => selection.typeOtherTime(e.target.value)}
              style={{
                fontFamily: "var(--ln-mono)",
                fontSize: 13.5,
                color: COLORS.ink,
                background: "#ffffff",
                border: `1px solid ${COLORS.border}`,
                borderRadius: 6,
                padding: "4px 8px",
              }}
            />
          </label>

          {selection.otherTimePast && (
            <p
              role="status"
              style={{
                marginTop: 8,
                textAlign: "center",
                fontFamily: "var(--ln-sans)",
                fontSize: 12.5,
                color: COLORS.burgundyBright,
              }}
            >
              That time has already passed today — pick a later one.
            </p>
          )}
        </div>
      )}

      {/* Selected summary pill */}
      {summary && (
        <div
          style={{
            marginTop: 16,
            padding: "9px 12px",
            borderRadius: 8,
            background: "rgba(125, 20, 33, 0.07)",
            border: "1px dashed rgba(125, 20, 33, 0.3)",
            textAlign: "center",
            fontFamily: "var(--ln-serif)",
            fontStyle: "italic",
            fontSize: 17,
            color: COLORS.burgundy,
          }}
        >
          {summary}
        </div>
      )}

      {/* Optional reply note */}
      <div style={{ marginTop: 16 }}>
        <label
          htmlFor="ln-reply-note"
          style={{
            display: "block",
            fontFamily: "var(--ln-mono)",
            fontSize: 11,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
            marginBottom: 6,
          }}
        >
          leave a little note back (optional)
        </label>
        <textarea
          id="ln-reply-note"
          rows={2}
          maxLength={400}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="can’t wait…"
          style={{
            width: "100%",
            resize: "vertical",
            borderRadius: 8,
            border: `1px solid ${COLORS.border}`,
            background: "#fffdf9",
            padding: "10px 12px",
            fontFamily: "var(--ln-sans)",
            fontSize: 14,
            color: COLORS.ink,
          }}
        />
      </div>

      {/* Submission error */}
      {error && (
        <p
          role="alert"
          style={{
            marginTop: 10,
            textAlign: "center",
            fontFamily: "var(--ln-sans)",
            fontSize: 13,
            color: COLORS.burgundyBright,
          }}
        >
          {error}
        </p>
      )}

      {/* Primary & secondary actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
        <button
          type="button"
          disabled={!selection.choice || busy}
          onClick={onYes}
          style={{
            width: "100%",
            padding: "14px 20px",
            borderRadius: 999,
            border: "none",
            background: selection.choice ? COLORS.burgundy : "#bfa9ab",
            color: COLORS.creamText,
            fontFamily: "var(--ln-sans)",
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "0.02em",
            cursor: selection.choice && !busy ? "pointer" : "not-allowed",
            boxShadow: selection.choice ? "0 10px 24px rgba(89, 17, 27, 0.28)" : "none",
          }}
        >
          {busy ? "sealing your answer…" : "Yes, be my valentine ♥"}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onMaybeLater}
          style={{
            width: "100%",
            padding: "10px 16px",
            borderRadius: 999,
            border: "none",
            background: "transparent",
            color: COLORS.inkSoft,
            fontFamily: "var(--ln-sans)",
            fontSize: 13.5,
            cursor: busy ? "not-allowed" : "pointer",
            textDecoration: "underline",
            textUnderlineOffset: 4,
          }}
        >
          Maybe later
        </button>
      </div>
    </article>
  );
}
