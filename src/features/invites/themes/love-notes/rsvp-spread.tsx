"use client";

import type { PublicInvite } from "../../types";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { isoDate, type PlanSelection } from "../shared/use-plan-selection";
import { HeartDateCircle, KissMark, SketchHeart } from "./ornaments";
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
  if (selection.time) return "Now circle a day on the calendar ♥";
  return "";
}

/**
 * Page 04 — Crimson Editorial Calendar & Keepsake RSVP (inspired by Ref #5 bottom-left):
 * Deep crimson velvet page with gold-cream script corners, overlapping Polaroid snapshot,
 * cream calendar card with red-header month & animated hand-drawn heart circling the date,
 * lipstick kiss stamp, and tactile RSVP stamp button.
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
  const polaroidPhoto = invite.imageUrl || invite.plan.photos[0]?.url || invite.plan.stops[0]?.photos[0]?.url || null;

  return (
    <article
      style={{
        position: "relative",
        backgroundColor: "#931220",
        backgroundImage: `${GRAIN}, linear-gradient(160deg, #a61727 0%, #7d0e1b 55%, #5b0913 100%)`,
        color: COLORS.creamText,
        borderRadius: "2px 6px 6px 2px",
        padding: "20px 18px 26px 22px",
        boxShadow: "0 18px 42px rgba(24, 3, 7, 0.48)",
        overflow: "hidden",
      }}
    >
      {/* Left book spine crease */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 12,
          background: "linear-gradient(90deg, rgba(20,2,5,0.42) 0%, transparent 100%)",
        }}
      />

      {/* Top row: gold-cream script "save the date" + floating mini hearts */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--ln-script)",
              fontSize: 30,
              lineHeight: 0.96,
              color: "#f5d7b8",
              transform: "rotate(-3deg)",
            }}
          >
            say yes
            <br />
            to this day
          </p>
        </div>

        <div aria-hidden="true" style={{ display: "flex", gap: 4, paddingTop: 4 }}>
          <SketchHeart size={18} color="#f5d7b8" rotate={-14} />
          <SketchHeart size={22} color="#f8e3ca" rotate={12} style={{ marginTop: 8 }} />
          <SketchHeart size={15} color="#f5d7b8" rotate={-6} />
        </div>
      </div>

      {/* Overlapping tilted Polaroid above the calendar card (Ref #5 bottom-left!) */}
      {polaroidPhoto && (
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "76%",
            margin: "6px auto -18px",
            background: "#fffdf9",
            padding: "8px 8px 18px",
            boxShadow: "0 10px 24px rgba(28, 3, 7, 0.4)",
            transform: "rotate(-1.8deg)",
          }}
        >
          <img
            src={polaroidPhoto}
            alt="Our date"
            style={{ width: "100%", aspectRatio: "16 / 9.5", objectFit: "cover", display: "block" }}
          />
        </div>
      )}

      {/* Crisp cream calendar & time sheet sitting on the crimson velvet page */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          backgroundColor: "#fffdf9",
          backgroundImage: GRAIN,
          color: COLORS.ink,
          borderRadius: 3,
          padding: polaroidPhoto ? "28px 14px 18px" : "18px 14px 18px",
          boxShadow: "0 14px 32px rgba(24, 3, 7, 0.42)",
        }}
      >
        <p
          style={{
            margin: "0 0 12px",
            textAlign: "center",
            fontFamily: "var(--ln-mono)",
            fontSize: 10.5,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
          }}
        >
          times in {timezoneLabel(invite.timezone)}
        </p>

        {/* Creator's preset Time slots */}
        {invite.timeSlots.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: invite.allowCustomTime ? 14 : 0 }}>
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
                    padding: "11px 12px",
                    borderRadius: 3,
                    border: selected ? `2px solid ${COLORS.burgundyBright}` : `1px solid ${COLORS.border}`,
                    background: selected ? "rgba(125, 20, 33, 0.08)" : "#ffffff",
                    color: COLORS.ink,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    cursor: "pointer",
                    fontFamily: "var(--ln-sans)",
                    fontSize: 13.5,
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

        {/* Heart-circled Calendar + Time choices */}
        {invite.allowCustomTime && (
          <div>
            {/* Month pager */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <button
                type="button"
                aria-label="Previous month"
                disabled={!calendar.canGoBack}
                onClick={() => calendar.page(-1)}
                style={{
                  background: "none",
                  border: "none",
                  padding: "2px 8px",
                  fontSize: 20,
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
                  fontWeight: 700,
                  fontSize: 18,
                  letterSpacing: "0.1em",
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
                  padding: "2px 8px",
                  fontSize: 20,
                  color: COLORS.burgundy,
                  cursor: calendar.canGoForward ? "pointer" : "default",
                  visibility: calendar.canGoForward ? "visible" : "hidden",
                }}
              >
                ›
              </button>
            </div>

            {/* Lined 7-column calendar with crimson weekday header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                border: `1px solid ${COLORS.border}`,
                background: "#fffdf9",
              }}
            >
              {DAY_HEADERS.map((d) => (
                <div
                  key={d}
                  style={{
                    textAlign: "center",
                    padding: "6px 2px",
                    fontFamily: "var(--ln-mono)",
                    fontSize: 9.5,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    color: COLORS.creamText,
                    background: "#931220",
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
                        height: 36,
                        borderRight: `1px solid ${COLORS.border}`,
                        borderBottom: `1px solid ${COLORS.border}`,
                        background: "rgba(238, 229, 216, 0.25)",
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
                      height: 36,
                      border: "none",
                      borderRight: `1px solid ${COLORS.border}`,
                      borderBottom: `1px solid ${COLORS.border}`,
                      background: "transparent",
                      fontFamily: "var(--ln-sans)",
                      fontSize: 13,
                      fontWeight: selected ? 700 : 500,
                      color: past ? COLORS.inkFaint : selected ? "#931220" : COLORS.ink,
                      cursor: past ? "default" : "pointer",
                      textDecoration: today ? "underline" : undefined,
                      textUnderlineOffset: 3,
                      padding: 0,
                    }}
                  >
                    {day}
                    {selected && <HeartDateCircle color="#a81324" />}
                  </button>
                );
              })}
            </div>

            {/* Clean stationery time slots */}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 14 }}>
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
                      padding: "6px 11px",
                      borderRadius: 2,
                      border: selected ? "1.5px solid #931220" : `1px solid ${COLORS.border}`,
                      background: selected ? "#931220" : "#fffdf9",
                      color: past ? COLORS.inkFaint : selected ? COLORS.creamText : COLORS.ink,
                      fontFamily: "var(--ln-mono)",
                      fontSize: 12,
                      fontWeight: selected ? 700 : 400,
                      cursor: past ? "not-allowed" : "pointer",
                      textDecoration: past ? "line-through" : undefined,
                      opacity: past ? 0.55 : 1,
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
                fontFamily: "var(--ln-sans)",
                fontSize: 12.5,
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
                  fontSize: 12.5,
                  color: COLORS.ink,
                  background: "#ffffff",
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 2,
                  padding: "3px 6px",
                }}
              />
            </label>

            {selection.otherTimePast && (
              <p role="status" style={{ marginTop: 6, textAlign: "center", fontSize: 12, color: COLORS.burgundyBright }}>
                That time has already passed today — pick a later one.
              </p>
            )}
          </div>
        )}

        {summary && (
          <p
            style={{
              margin: "12px 0 0",
              textAlign: "center",
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontSize: 16.5,
              color: "#931220",
            }}
          >
            {summary}
          </p>
        )}

        {/* Lined stationery reply note */}
        <div style={{ marginTop: 12 }}>
          <input
            id="ln-reply-note"
            type="text"
            maxLength={400}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="write a little note back (optional)…"
            aria-label="Leave a note back (optional)"
            style={{
              width: "100%",
              border: "none",
              borderBottom: `1px dashed ${COLORS.border}`,
              background: "transparent",
              padding: "8px 2px",
              fontFamily: "var(--ln-hand)",
              fontSize: 19,
              color: COLORS.ink,
              textAlign: "center",
              outline: "none",
            }}
          />
        </div>
      </div>

      {error && (
        <p role="alert" style={{ marginTop: 10, textAlign: "center", fontSize: 13, color: "#ffd2d7" }}>
          {error}
        </p>
      )}

      {/* Tactile crimson-page RSVP footer with kiss stamp & cream button */}
      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <button
          type="button"
          disabled={!selection.choice || busy}
          onClick={onYes}
          style={{
            width: "100%",
            padding: "13px 20px",
            borderRadius: 3,
            border: "1.5px solid #f5d7b8",
            background: selection.choice ? COLORS.cream : "rgba(248, 243, 235, 0.25)",
            color: selection.choice ? "#7d0e1b" : "rgba(250, 244, 236, 0.65)",
            fontFamily: "var(--ln-serif)",
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: "0.03em",
            cursor: selection.choice && !busy ? "pointer" : "not-allowed",
            boxShadow: selection.choice ? "0 10px 22px rgba(20, 2, 5, 0.35)" : "none",
          }}
        >
          {busy ? "sealing your answer…" : "Yes, be my valentine ♥"}
        </button>

        <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 2 }}>
          <KissMark size={38} />
          <button
            type="button"
            disabled={busy}
            onClick={onMaybeLater}
            style={{
              background: "none",
              border: "none",
              color: "rgba(250, 244, 236, 0.78)",
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontSize: 14.5,
              cursor: busy ? "not-allowed" : "pointer",
              textDecoration: "underline",
              textUnderlineOffset: 4,
            }}
          >
            maybe another time
          </button>
          <span
            aria-hidden="true"
            style={{
              fontFamily: "var(--ln-script)",
              fontSize: 21,
              color: "#f5d7b8",
              transform: "rotate(-4deg)",
            }}
          >
            xoxo
          </span>
        </div>
      </div>
    </article>
  );
}
