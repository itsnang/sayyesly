"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { isoDate, type PlanSelection } from "../shared/use-plan-selection";
import { HeartDateCircle, KissMark, SketchHeart, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

const DAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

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
    return `${w.weekday}, ${w.date} · ${w.time}`.toLowerCase();
  }
  if (selection.date && selection.time) {
    const { month, day, weekday } = parseIsoDate(selection.date);
    return `${WEEKDAYS[weekday]}, ${MONTHS[month]} ${day} · ${timeLabel(selection.time)}`.toLowerCase();
  }
  if (selection.date) return "pick a time below";
  if (selection.time) return "circle a date above";
  return "";
}

/**
 * Band 4 — Full-bleed vivid crimson editorial keepsake spread:
 * Gold-cream script header, overlapping cotton Polaroid, minimalist warm-cotton
 * horizontal-hairline calendar (tapping stamps a hand-drawn crimson heart),
 * sleek pill time selectors, and tactile wax-seal RSVP button.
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

  // Chunk calendar cells into 7-day rows for clean horizontal-hairline editorial rules
  const weeks: Array<Array<number | null>> = [];
  for (let i = 0; i < calendar.cells.length; i += 7) {
    weeks.push(calendar.cells.slice(i, i + 7));
  }

  return (
    <section
      aria-label="Pick a time and reply"
      style={{
        width: "100%",
        backgroundColor: COLORS.crimson,
        backgroundImage: `${GRAIN}, linear-gradient(180deg, #ab121d 0%, ${COLORS.crimson} 52%, ${COLORS.crimsonDeep} 100%)`,
        color: COLORS.cream,
        padding: "56px 20px 92px",
        display: "flex",
        justifyContent: "center",
        borderTop: "1px solid rgba(246, 222, 180, 0.16)",
      }}
    >
      <div style={{ width: "min(436px, 100%)" }}>
        {/* Top corners: sweeping gold-cream script + sketchy cream hearts */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "0 4px" }}>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: 40,
              lineHeight: 0.86,
              color: COLORS.goldCream,
              transform: "rotate(-3.5deg)",
            }}
          >
            save the
            <br />
            date
          </h2>
          <div aria-hidden="true" style={{ display: "flex", gap: 5, paddingTop: 4 }}>
            <SketchHeart size={18} color={COLORS.goldCream} rotate={-14} />
            <SketchHeart size={22} color="#fff2d6" rotate={12} style={{ marginTop: 8 }} />
            <SketchHeart size={15} color={COLORS.goldCream} rotate={-8} />
          </div>
        </div>

        {/* Cotton-white Polaroid overlapping the top of the calendar sheet */}
        {polaroidPhoto && (
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: "78%",
              margin: "8px auto -20px",
              background: "#fdfbf7",
              padding: "9px 9px 18px",
              boxShadow: "0 14px 30px rgba(28, 3, 7, 0.38)",
              transform: "rotate(-1.2deg)",
              borderRadius: 1,
            }}
          >
            <img src={polaroidPhoto} alt="" style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", display: "block" }} />
          </div>
        )}

        {/* Warm cotton editorial calendar card */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            backgroundColor: "#fcf8f1",
            backgroundImage: GRAIN,
            color: COLORS.ink,
            borderRadius: 3,
            padding: polaroidPhoto ? "36px 18px 24px" : "24px 18px 24px",
            boxShadow: "0 16px 36px rgba(24, 3, 7, 0.36)",
          }}
        >
          {invite.timeSlots.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: invite.allowCustomTime ? 20 : 0 }}>
              <p
                style={{
                  margin: "0 0 4px",
                  textAlign: "center",
                  fontFamily: "var(--ln-print)",
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: COLORS.inkSoft,
                }}
              >
                {timezoneLabel(invite.timezone)}
              </p>
              {invite.timeSlots.map((slot) => {
                const w = formatInZone(slot.startsAt, invite.timezone);
                const selected = selection.slotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selection.pickSlot(slot.id)}
                    className="ln-focus-light"
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: 999,
                      border: selected ? `1.5px solid ${COLORS.crimson}` : "1px solid rgba(154, 15, 26, 0.18)",
                      background: selected ? "rgba(163, 13, 23, 0.08)" : "#ffffff",
                      color: selected ? COLORS.crimson : COLORS.ink,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      fontFamily: "var(--ln-print)",
                      fontSize: 13.5,
                      fontWeight: selected ? 600 : 500,
                      fontVariantNumeric: "tabular-nums",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    <span>
                      {w.weekday}, {w.date} · {w.time}
                    </span>
                    <span aria-hidden="true" style={{ color: selected ? COLORS.crimson : COLORS.inkMuted, fontSize: 15 }}>
                      {selected ? "♥" : "♡"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {invite.allowCustomTime && (
            <div>
              {/* Month pager header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={!calendar.canGoBack}
                  onClick={() => calendar.page(-1)}
                  className="ln-focus-light"
                  style={{
                    background: "none",
                    border: "none",
                    padding: "4px 10px",
                    fontSize: 20,
                    color: COLORS.crimson,
                    cursor: calendar.canGoBack ? "pointer" : "default",
                    visibility: calendar.canGoBack ? "visible" : "hidden",
                  }}
                >
                  ‹
                </button>
                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "var(--ln-print)",
                      fontWeight: 700,
                      fontSize: 13,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: COLORS.ink,
                    }}
                  >
                    {MONTHS[calendar.month]} {calendar.year}
                  </div>
                  {invite.timeSlots.length === 0 && (
                    <div
                      style={{
                        marginTop: 2,
                        fontFamily: "var(--ln-print)",
                        fontSize: 10.5,
                        letterSpacing: "0.06em",
                        color: COLORS.inkSoft,
                      }}
                    >
                      {timezoneLabel(invite.timezone)}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={!calendar.canGoForward}
                  onClick={() => calendar.page(1)}
                  className="ln-focus-light"
                  style={{
                    background: "none",
                    border: "none",
                    padding: "4px 10px",
                    fontSize: 20,
                    color: COLORS.crimson,
                    cursor: calendar.canGoForward ? "pointer" : "default",
                    visibility: calendar.canGoForward ? "visible" : "hidden",
                  }}
                >
                  ›
                </button>
              </div>

              {/* Airy crimson weekday initials row */}
              <div
                style={{
                  marginTop: 12,
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  paddingBottom: 6,
                }}
              >
                {DAY_INITIALS.map((d, i) => (
                  <div
                    key={i}
                    style={{
                      textAlign: "center",
                      fontFamily: "var(--ln-print)",
                      fontSize: 10.5,
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      color: COLORS.crimson,
                      opacity: 0.78,
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Minimalist horizontal-hairline calendar grid */}
              <div style={{ borderBottom: "1px solid rgba(154, 15, 26, 0.14)" }}>
                {weeks.map((week, wIdx) => (
                  <div
                    key={`w-${wIdx}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                      borderTop: "1px solid rgba(154, 15, 26, 0.14)",
                    }}
                  >
                    {week.map((day, dIdx) => {
                      if (day === null) {
                        return <div key={`empty-${wIdx}-${dIdx}`} style={{ height: 42 }} />;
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
                            height: 42,
                            border: "none",
                            background: "transparent",
                            fontFamily: "var(--ln-print)",
                            fontSize: 13,
                            fontWeight: selected ? 700 : 500,
                            fontVariantNumeric: "tabular-nums",
                            color: past ? "rgba(158, 135, 138, 0.45)" : selected ? COLORS.crimson : COLORS.ink,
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
                ))}
              </div>

              {/* Sleek pill time selectors */}
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 7, marginTop: 18 }}>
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
                      className="ln-focus-light"
                      style={{
                        padding: "7px 14px",
                        borderRadius: 999,
                        border: selected ? `1.5px solid ${COLORS.crimson}` : "1px solid rgba(154, 15, 26, 0.2)",
                        background: selected ? COLORS.crimson : "#ffffff",
                        color: past ? "#c6b7b9" : selected ? "#ffffff" : COLORS.ink,
                        fontFamily: "var(--ln-print)",
                        fontSize: 12,
                        fontWeight: selected ? 600 : 500,
                        fontVariantNumeric: "tabular-nums",
                        cursor: past ? "not-allowed" : "pointer",
                        textDecoration: past ? "line-through" : undefined,
                        opacity: past ? 0.5 : 1,
                        WebkitTapHighlightColor: "transparent",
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
                  marginTop: 14,
                  fontFamily: "var(--ln-print)",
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
                  className="ln-focus-light"
                  style={{
                    fontFamily: "var(--ln-print)",
                    fontSize: 12,
                    fontWeight: 500,
                    fontVariantNumeric: "tabular-nums",
                    color: COLORS.ink,
                    background: "#ffffff",
                    border: "1px solid rgba(154, 15, 26, 0.2)",
                    borderRadius: 999,
                    padding: "4px 10px",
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
              aria-live="polite"
              style={{
                margin: "18px 0 0",
                textAlign: "center",
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: "clamp(21px, 5.8vw, 25px)",
                lineHeight: 1.12,
                color: COLORS.crimson,
              }}
            >
              {summary}
            </p>
          )}

          <div style={{ marginTop: 14 }}>
            <input
              id="ln-reply-note"
              type="text"
              maxLength={400}
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="write a note back (optional)"
              aria-label="Write a note back (optional)"
              className="ln-focus-light"
              style={{
                width: "100%",
                borderTop: "none",
                borderRight: "none",
                borderLeft: "none",
                borderBottom: "1px dashed rgba(154, 15, 26, 0.28)",
                background: "transparent",
                padding: "7px 4px",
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
          <p role="alert" style={{ marginTop: 12, textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 13, color: "#ffe1e4" }}>
            {error}
          </p>
        )}

        {/* Tactile cotton-paper wax-seal RSVP CTA & editorial footer */}
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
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
              padding: "13px 20px",
              borderRadius: 3,
              border: selection.choice ? `1px solid ${COLORS.goldCream}` : "1px solid rgba(255, 244, 232, 0.34)",
              backgroundColor: selection.choice ? "#fcf8f1" : "rgba(255, 248, 240, 0.14)",
              backgroundImage: selection.choice ? GRAIN : undefined,
              color: selection.choice ? COLORS.oxblood : "rgba(255, 244, 232, 0.72)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 11,
              fontFamily: "var(--ln-print)",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              cursor: selection.choice && !busy ? "pointer" : "not-allowed",
              boxShadow: selection.choice
                ? stampingSeal || busy
                  ? "inset 0 0 0 3px #fcf8f1, inset 0 0 0 4px rgba(163, 13, 23, 0.28), 0 3px 8px rgba(20, 2, 5, 0.32)"
                  : "inset 0 0 0 3px #fcf8f1, inset 0 0 0 4px rgba(163, 13, 23, 0.22), 0 12px 26px rgba(20, 2, 5, 0.36)"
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
              className="ln-focus-dark"
              style={{
                background: "none",
                border: "none",
                color: "rgba(255, 244, 232, 0.88)",
                fontFamily: "var(--ln-print)",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.06em",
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
      </div>
    </section>
  );
}
