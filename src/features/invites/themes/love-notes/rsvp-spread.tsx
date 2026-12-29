"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel, timezoneLabel, WEEKDAYS } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { isoDate, type PlanSelection } from "../shared/use-plan-selection";
import {
  HandDrawnCardFrame,
  HandDrawnChipOutline,
  HandDrawnRule,
  HeartDateCircle,
  KissMark,
  MaskingTape,
  Rosebud,
  SketchHeart,
  WaxSeal,
} from "./ornaments";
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
 * Band 3 (final spread) — Vivid crimson hand-drawn sketchbook keepsake:
 * Gold-cream script header, taped hand-drawn café Polaroid, cotton paper sheet
 * framed in wobbly fountain-pen ink with hand-lettered calendar dates, organic
 * ink rules, hand-sketched time chips, and an intact whole-heart wax-seal RSVP.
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
        padding: "56px 20px 96px",
        display: "flex",
        justifyContent: "center",
        borderTop: "1px solid rgba(246, 222, 180, 0.16)",
      }}
    >
      <div style={{ width: "min(436px, 100%)" }}>
        {/* Top corners: sweeping gold-cream brush script + sketchy cream hearts */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "0 4px" }}>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: 42,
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

        {/* Taped cotton-white Polaroid overlapping the top of the sketchbook calendar */}
        {polaroidPhoto && (
          <div
            style={{
              position: "relative",
              zIndex: 3,
              width: "78%",
              margin: "14px auto -22px",
              background: "#fdfbf7",
              padding: "9px 9px 18px",
              boxShadow: "0 14px 30px rgba(28, 3, 7, 0.38)",
              transform: "rotate(-1.5deg)",
              borderRadius: 1,
            }}
          >
            <MaskingTape
              width={92}
              height={22}
              style={{ position: "absolute", top: -11, left: "50%", transform: "translateX(-50%) rotate(2.5deg)", zIndex: 4 }}
            />
            <img src={polaroidPhoto} alt="" style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", display: "block" }} />
          </div>
        )}

        {/* Hand-drawn sketchbook cotton calendar card */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            backgroundColor: "#fcf8f0",
            backgroundImage: GRAIN,
            color: COLORS.ink,
            borderRadius: 2,
            padding: polaroidPhoto ? "38px 20px 26px" : "24px 20px 26px",
            boxShadow: "0 16px 36px rgba(24, 3, 7, 0.36)",
          }}
        >
          {/* Organic fountain-pen hand-drawn outer border */}
          <HandDrawnCardFrame />

          {/* Tiny hand-drawn burgundy rosebud etching perched under the Polaroid */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
            <Rosebud width={54} style={{ opacity: 0.85 }} />
          </div>

          {invite.timeSlots.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: invite.allowCustomTime ? 20 : 0 }}>
              <p
                style={{
                  margin: "0 0 4px",
                  textAlign: "center",
                  fontFamily: "var(--ln-marker)",
                  fontSize: 12,
                  letterSpacing: "0.04em",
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
                    className="ln-chip-btn ln-focus-light"
                    style={{
                      position: "relative",
                      width: "100%",
                      padding: "11px 16px",
                      border: "none",
                      background: "transparent",
                      color: selected ? "#fffdf9" : COLORS.ink,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      fontFamily: "var(--ln-marker)",
                      fontSize: 14.5,
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    <HandDrawnChipOutline
                      filled={selected}
                      color={selected ? COLORS.crimsonDeep : "rgba(124, 17, 24, 0.38)"}
                    />
                    <span style={{ position: "relative", zIndex: 1 }}>
                      {w.weekday}, {w.date} · {w.time}
                    </span>
                    <span aria-hidden="true" style={{ position: "relative", zIndex: 1, color: selected ? COLORS.goldCream : COLORS.crimson, fontSize: 15 }}>
                      {selected ? "♥" : "♡"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {invite.allowCustomTime && (
            <div>
              {/* Hand-lettered month header with ink arrows */}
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
                    fontFamily: "var(--ln-hand)",
                    fontWeight: 700,
                    fontSize: 28,
                    lineHeight: 1,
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
                      fontFamily: "var(--ln-hand)",
                      fontWeight: 700,
                      fontSize: 31,
                      lineHeight: 1,
                      letterSpacing: "0.01em",
                      color: COLORS.oxblood,
                      transform: "rotate(-1deg)",
                    }}
                  >
                    {MONTHS[calendar.month]} {calendar.year}
                  </div>
                  {invite.timeSlots.length === 0 && (
                    <div
                      style={{
                        marginTop: 4,
                        fontFamily: "var(--ln-marker)",
                        fontSize: 11,
                        letterSpacing: "0.04em",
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
                    fontFamily: "var(--ln-hand)",
                    fontWeight: 700,
                    fontSize: 28,
                    lineHeight: 1,
                    color: COLORS.crimson,
                    cursor: calendar.canGoForward ? "pointer" : "default",
                    visibility: calendar.canGoForward ? "visible" : "hidden",
                  }}
                >
                  ›
                </button>
              </div>

              {/* Hand-lettered weekday initials row */}
              <div
                style={{
                  marginTop: 10,
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  paddingBottom: 2,
                }}
              >
                {DAY_INITIALS.map((d, i) => (
                  <div
                    key={i}
                    style={{
                      textAlign: "center",
                      fontFamily: "var(--ln-marker)",
                      fontSize: 12.5,
                      color: COLORS.crimson,
                      opacity: 0.85,
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Hand-drawn fountain-pen sketchbook calendar rows */}
              <div>
                {weeks.map((week, wIdx) => (
                  <div key={`w-${wIdx}`}>
                    <HandDrawnRule variant={wIdx} color="rgba(124, 17, 24, 0.2)" />
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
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
                              fontFamily: "var(--ln-marker)",
                              fontSize: 15,
                              color: past ? "rgba(158, 135, 138, 0.42)" : selected ? COLORS.crimson : COLORS.ink,
                              cursor: past ? "default" : "pointer",
                              textDecoration: today ? "underline" : undefined,
                              textDecorationStyle: today ? "wavy" : undefined,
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
                  </div>
                ))}
                <HandDrawnRule variant={weeks.length} color="rgba(124, 17, 24, 0.2)" />
              </div>

              {/* Hand-sketched fountain-pen time chips */}
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 9, marginTop: 18 }}>
                {timesFor(invite.timeOfDay).map((t, idx) => {
                  const past = selection.isTimePast(t);
                  const selected = !selection.slotId && selection.time === t;
                  const tilt = idx % 2 === 0 ? "-1deg" : "1deg";
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={past}
                      aria-pressed={selected}
                      onClick={() => selection.pickTime(t)}
                      className="ln-chip-btn ln-focus-light"
                      style={{
                        position: "relative",
                        padding: "8px 16px",
                        border: "none",
                        background: "transparent",
                        color: past ? "#c6b7b9" : selected ? "#fffdf9" : COLORS.ink,
                        fontFamily: "var(--ln-marker)",
                        fontSize: 13.5,
                        letterSpacing: "0.02em",
                        cursor: past ? "not-allowed" : "pointer",
                        textDecoration: past ? "line-through" : undefined,
                        opacity: past ? 0.5 : 1,
                        transform: `rotate(${tilt})`,
                        WebkitTapHighlightColor: "transparent",
                      }}
                    >
                      <HandDrawnChipOutline
                        filled={selected}
                        color={selected ? COLORS.crimsonDeep : "rgba(124, 17, 24, 0.4)"}
                      />
                      <span style={{ position: "relative", zIndex: 1 }}>{timeLabel(t)}</span>
                    </button>
                  );
                })}
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 9,
                  marginTop: 15,
                  fontFamily: "var(--ln-marker)",
                  fontSize: 14,
                  color: COLORS.inkSoft,
                }}
              >
                <span>or another time</span>
                <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                  <HandDrawnChipOutline color="rgba(124, 17, 24, 0.34)" />
                  <input
                    type="time"
                    min={selection.minTime}
                    value={selection.otherTime}
                    onChange={(e) => selection.typeOtherTime(e.target.value)}
                    className="ln-focus-light"
                    style={{
                      position: "relative",
                      zIndex: 1,
                      fontFamily: "var(--ln-marker)",
                      fontSize: 13,
                      color: COLORS.ink,
                      background: "transparent",
                      border: "none",
                      padding: "6px 12px",
                      outline: "none",
                    }}
                  />
                </span>
              </label>

              {selection.otherTimePast && (
                <p role="status" style={{ marginTop: 6, textAlign: "center", fontFamily: "var(--ln-marker)", fontSize: 12.5, color: COLORS.crimson }}>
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
                fontSize: "clamp(22px, 6vw, 27px)",
                lineHeight: 1.12,
                color: COLORS.crimson,
              }}
            >
              {summary}
            </p>
          )}

          {/* Hand-drawn dashed ink reply line */}
          <div style={{ marginTop: 12 }}>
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
                border: "none",
                background: "transparent",
                padding: "7px 4px 4px",
                fontFamily: "var(--ln-hand)",
                fontWeight: 500,
                fontSize: 25,
                color: COLORS.ink,
                textAlign: "center",
                outline: "none",
              }}
            />
            <HandDrawnRule dashed variant={1} color="rgba(124, 17, 24, 0.34)" />
          </div>
        </div>

        {error && (
          <p role="alert" style={{ marginTop: 12, textAlign: "center", fontFamily: "var(--ln-marker)", fontSize: 13.5, color: "#ffe1e4" }}>
            {error}
          </p>
        )}

        {/* Hand-sketched cotton stationery RSVP button with intact whole-heart wax seal */}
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
              border: "none",
              background: "transparent",
              color: selection.choice ? COLORS.oxblood : "rgba(255, 244, 232, 0.78)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 11,
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: 27,
              lineHeight: 1,
              letterSpacing: "0.01em",
              cursor: selection.choice && !busy ? "pointer" : "not-allowed",
              transform: selection.choice && (stampingSeal || busy) ? "translateY(2px) rotate(-0.4deg)" : "rotate(-0.6deg)",
              transition: "transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)",
              WebkitTapHighlightColor: "transparent",
              filter: selection.choice ? "drop-shadow(0 10px 20px rgba(24, 3, 7, 0.34))" : "none",
            }}
          >
            <HandDrawnChipOutline
              filled={true}
              fillColor={selection.choice ? "#fcf8f0" : "rgba(255, 248, 240, 0.16)"}
              color={selection.choice ? COLORS.goldCream : "rgba(255, 244, 232, 0.38)"}
            />
            <span
              aria-hidden="true"
              style={{
                position: "relative",
                zIndex: 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                opacity: selection.choice ? 1 : 0.48,
              }}
            >
              <WaxSeal size={32} pressed={stampingSeal || busy} />
            </span>
            <span style={{ position: "relative", zIndex: 1 }}>
              {busy ? "sealing your yes…" : "yes, be my valentine"}
            </span>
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
                color: "rgba(255, 244, 232, 0.9)",
                fontFamily: "var(--ln-marker)",
                fontSize: 14.5,
                letterSpacing: "0.03em",
                cursor: busy ? "not-allowed" : "pointer",
                textDecoration: "underline",
                textDecorationStyle: "wavy",
                textUnderlineOffset: 5,
              }}
            >
              maybe another time
            </button>
            <span
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: 27,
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
