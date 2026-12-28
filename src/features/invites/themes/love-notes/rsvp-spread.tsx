"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { isoDate, type PlanSelection } from "../shared/use-plan-selection";
import { HeartDateCircle, KissMark, SketchHeart, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

const DAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
 * Artifact 3 — Faithful recreation of Ref #5 bottom-left (crimson calendar page):
 * Vivid crimson card (#a30d17), gold-cream corner script, 3 floating cream hearts,
 * overlapping Polaroid snapshot above a crisp white calendar with red month header
 * where tapping a date circles it in a hand-drawn red heart, plus lipstick kiss stamp.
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
  const [stampingSeal, setStampingSeal] = useState(false);
  const [stampTick, setStampTick] = useState(0);

  return (
    <article
      style={{
        position: "relative",
        backgroundColor: COLORS.crimson,
        backgroundImage: `${GRAIN}, linear-gradient(160deg, #b3121e 0%, ${COLORS.crimson} 55%, ${COLORS.crimsonDeep} 100%)`,
        color: COLORS.cream,
        borderRadius: 3,
        padding: "20px 18px 26px",
        boxShadow: "0 20px 44px rgba(14, 2, 4, 0.55)",
        overflow: "hidden",
      }}
    >
      {/* Top corners matching Ref #5 bottom-left */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--ln-hand)",
            fontWeight: 700,
            fontSize: 34,
            lineHeight: 0.88,
            color: COLORS.goldCream,
            transform: "rotate(-4deg)",
          }}
        >
          save the
          <br />
          date
        </p>
        <div aria-hidden="true" style={{ display: "flex", gap: 4, paddingTop: 2 }}>
          <SketchHeart size={18} color={COLORS.goldCream} rotate={-14} />
          <SketchHeart size={22} color="#fff2d6" rotate={12} style={{ marginTop: 8 }} />
          <SketchHeart size={15} color={COLORS.goldCream} rotate={-8} />
        </div>
      </div>

      {/* White Polaroid overlapping the top of the calendar (exact Ref #5 composition) */}
      {polaroidPhoto && (
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "78%",
            margin: "4px auto -16px",
            background: "#ffffff",
            padding: "8px 8px 16px",
            boxShadow: "0 10px 24px rgba(28, 3, 7, 0.38)",
            transform: "rotate(-1.2deg)",
          }}
        >
          <img src={polaroidPhoto} alt="" style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", display: "block" }} />
        </div>
      )}

      {/* White calendar card */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          background: "#ffffff",
          color: COLORS.ink,
          borderRadius: 2,
          padding: polaroidPhoto ? "26px 14px 18px" : "18px 14px 18px",
          boxShadow: "0 12px 28px rgba(24, 3, 7, 0.36)",
        }}
      >
        <p
          style={{
            margin: "0 0 10px",
            textAlign: "center",
            fontFamily: "var(--ln-print)",
            fontSize: 10.5,
            fontWeight: 500,
            letterSpacing: "0.08em",
            color: COLORS.inkSoft,
          }}
        >
          {timezoneLabel(invite.timezone)}
        </p>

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
                    border: selected ? `1.5px solid ${COLORS.crimson}` : `1px solid ${COLORS.border}`,
                    background: selected ? "rgba(163, 13, 23, 0.07)" : "#ffffff",
                    color: COLORS.ink,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    fontFamily: "var(--ln-print)",
                    fontSize: 13.5,
                    fontWeight: selected ? 600 : 500,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <span>
                    {w.weekday}, {w.date} · {w.time}
                  </span>
                  <span aria-hidden="true" style={{ color: selected ? COLORS.crimson : COLORS.inkMuted }}>
                    {selected ? "♥" : "♡"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {invite.allowCustomTime && (
          <div>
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
                  color: COLORS.crimson,
                  cursor: calendar.canGoBack ? "pointer" : "default",
                  visibility: calendar.canGoBack ? "visible" : "hidden",
                }}
              >
                ‹
              </button>
              <span style={{ fontFamily: "var(--ln-print)", fontWeight: 700, fontSize: 13.5, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.ink }}>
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
                  color: COLORS.crimson,
                  cursor: calendar.canGoForward ? "pointer" : "default",
                  visibility: calendar.canGoForward ? "visible" : "hidden",
                }}
              >
                ›
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", border: `1px solid ${COLORS.border}` }}>
              {DAY_HEADERS.map((d) => (
                <div
                  key={d}
                  style={{
                    textAlign: "center",
                    padding: "6px 2px",
                    fontFamily: "var(--ln-print)",
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#ffffff",
                    background: COLORS.crimson,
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
                      style={{ height: 35, borderRight: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}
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
                    onClick={() => {
                      selection.pickDate(iso);
                      setStampTick((n) => n + 1);
                    }}
                    className={past ? undefined : "ln-day-btn ln-focus-light"}
                    style={{
                      position: "relative",
                      height: 35,
                      border: "none",
                      borderRight: `1px solid ${COLORS.border}`,
                      borderBottom: `1px solid ${COLORS.border}`,
                      background: "transparent",
                      fontFamily: "var(--ln-print)",
                      fontSize: 12.5,
                      fontWeight: selected ? 700 : 500,
                      fontVariantNumeric: "tabular-nums",
                      color: past ? "#c6b7b9" : selected ? COLORS.crimson : COLORS.ink,
                      cursor: past ? "default" : "pointer",
                      textDecoration: today ? "underline" : undefined,
                      textUnderlineOffset: 3,
                      padding: 0,
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    {day}
                    {selected && <HeartDateCircle key={`${iso}-${stampTick}`} color={COLORS.crimson} />}
                  </button>
                );
              })}
            </div>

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
                      border: selected ? `1.5px solid ${COLORS.crimson}` : `1px solid ${COLORS.border}`,
                      background: selected ? COLORS.crimson : "#ffffff",
                      color: past ? "#c6b7b9" : selected ? "#ffffff" : COLORS.ink,
                      fontFamily: "var(--ln-print)",
                      fontSize: 12,
                      fontWeight: selected ? 600 : 500,
                      fontVariantNumeric: "tabular-nums",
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
                fontFamily: "var(--ln-marker)",
                fontSize: 14.5,
                letterSpacing: "0.02em",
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
                  fontFamily: "var(--ln-print)",
                  fontSize: 12,
                  fontWeight: 500,
                  fontVariantNumeric: "tabular-nums",
                  color: COLORS.ink,
                  background: "#ffffff",
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 2,
                  padding: "3px 6px",
                }}
              />
            </label>

            {selection.otherTimePast && (
              <p role="status" style={{ marginTop: 6, textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 12, color: COLORS.crimson }}>
                That time has already passed today.
              </p>
            )}
          </div>
        )}

        {summary && (
          <p
            style={{
              margin: "12px 0 0",
              textAlign: "center",
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: 25,
              lineHeight: 1.1,
              color: COLORS.crimson,
            }}
          >
            {summary}
          </p>
        )}

        <div style={{ marginTop: 12 }}>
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
              padding: "6px 4px",
              fontFamily: "var(--ln-hand)",
              fontWeight: 500,
              fontSize: 24,
              color: COLORS.ink,
              textAlign: "center",
              outline: "none",
            }}
          />
        </div>
      </div>

      {error && (
        <p role="alert" style={{ marginTop: 10, textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 13, color: "#ffe1e4" }}>
          {error}
        </p>
      )}

      {/* Bottom crimson footer with tactile stationery wax-seal RSVP button & kiss stamp (Ref #5 bottom-left) */}
      <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <button
          type="button"
          disabled={!selection.choice || busy}
          onPointerDown={() => {
            if (selection.choice && !busy) setStampingSeal(true);
          }}
          onPointerUp={() => setStampingSeal(false)}
          onPointerLeave={() => setStampingSeal(false)}
          onPointerCancel={() => setStampingSeal(false)}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && selection.choice && !busy) setStampingSeal(true);
          }}
          onKeyUp={() => setStampingSeal(false)}
          onClick={onYes}
          className={selection.choice && !busy ? "ln-seal-btn ln-focus-dark" : "ln-focus-dark"}
          style={{
            position: "relative",
            width: "100%",
            padding: "11px 18px",
            borderRadius: 2,
            border: selection.choice ? `1px solid ${COLORS.goldCream}` : "1px solid rgba(255, 244, 232, 0.34)",
            backgroundColor: selection.choice ? "#fbf6ec" : "rgba(255, 248, 240, 0.16)",
            backgroundImage: selection.choice ? GRAIN : undefined,
            color: selection.choice ? COLORS.oxblood : "rgba(255, 244, 232, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 11,
            fontFamily: "var(--ln-marker)",
            fontSize: 17,
            letterSpacing: "0.04em",
            cursor: selection.choice && !busy ? "pointer" : "not-allowed",
            boxShadow: selection.choice
              ? stampingSeal || busy
                ? "inset 0 0 0 3px #fbf6ec, inset 0 0 0 4px rgba(163, 13, 23, 0.28), 0 2px 6px rgba(20, 2, 5, 0.32)"
                : "inset 0 0 0 3px #fbf6ec, inset 0 0 0 4px rgba(163, 13, 23, 0.24), 0 10px 22px rgba(20, 2, 5, 0.36)"
              : "none",
            transform: selection.choice && (stampingSeal || busy) ? "translateY(2px)" : "translateY(0px)",
            transition: "transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.15s ease",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              opacity: selection.choice ? 1 : 0.48,
            }}
          >
            <WaxSeal size={30} pressed={stampingSeal || busy} />
          </span>
          <span>{busy ? "sealing your yes…" : "yes, be my valentine"}</span>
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
              color: "rgba(255, 244, 232, 0.88)",
              fontFamily: "var(--ln-marker)",
              fontSize: 14.5,
              letterSpacing: "0.03em",
              cursor: busy ? "not-allowed" : "pointer",
              textDecoration: "underline",
              textUnderlineOffset: 4,
            }}
          >
            maybe another time
          </button>
          <span
            style={{
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: 26,
              color: COLORS.goldCream,
              transform: "rotate(-4deg)",
            }}
          >
            02.14
          </span>
        </div>
      </div>
    </article>
  );
}
