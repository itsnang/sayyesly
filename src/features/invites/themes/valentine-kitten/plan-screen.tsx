"use client";

import Image from "next/image";
import { useState } from "react";
import { isOptimizable } from "@/lib/media";
import type { PlanChoice } from "../../hooks/use-invite-answer";
import type { Plan, PlanPhoto, PublicInvite } from "../../types";
import { NOTE_MAX_LENGTH } from "../../utils/answer";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel as sharedTimeLabel, timezoneLabel } from "../shared/format";
import { isoDate, usePlanSelection, type PlanSelection } from "../shared/use-plan-selection";
import { CatMood, CupidWingsOverlay, DEFAULT_CAT_IMAGE, HeartHeadbandOverlay } from "./cat-illustration";
import { HeartDateCircle, PillButton, TapeStrip, WobbleFilter, WobblyBorder } from "./ornaments";
import { COLORS } from "./palette";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthName = (m: number) => MONTHS[m]?.toLowerCase() ?? "";
const timeLabel = (value: string) => sharedTimeLabel(value).toLowerCase();

function dateLabel(iso: string): string {
  const { month, day } = parseIsoDate(iso);
  return `${monthName(month)} ${day}`;
}

function pickHint(selection: PlanSelection, invite: PublicInvite, error: string | null): string {
  if (error) return error;
  if (selection.slot) {
    const w = formatInZone(selection.slot.startsAt, invite.timezone);
    return `${w.date.toLowerCase()} at ${w.time.toLowerCase()} — can't wait! ♥`;
  }
  if (selection.date && selection.time) return `${dateLabel(selection.date)} at ${timeLabel(selection.time)} — can't wait! ♥`;
  if (selection.date) return `${dateLabel(selection.date)} ♥ — now pick a time ↓`;
  if (selection.time) return `${timeLabel(selection.time)} ♥ — now pick a day ↑`;
  return invite.timeSlots.length > 0 ? "pick a time above ↑" : "circle our day & pick a time ↑";
}

type PlanScreenProps = {
  invite: PublicInvite;
  busy: boolean;
  error: string | null;
  onConfirm: (choice: PlanChoice, note: string) => void;
};

/**
 * After Yes: a rose-cream Valentine postcard with the Cupid Kitten peeking
 * over the top-right edge, Polaroid plan photos, a crisp 7-column calendar
 * with animated hand-drawn red heart date-circling, and Time slots / Custom time.
 */
export function PlanScreen({ invite, busy, error, onConfirm }: PlanScreenProps) {
  const selection = usePlanSelection(invite);
  const [note, setNote] = useState("");
  const [heartTick, setHeartTick] = useState(0);
  const ready = Boolean(selection.choice) && !busy;
  const tzLabel = timezoneLabel(invite.timezone);

  return (
    <>
      <WobbleFilter />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100svh",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "88px 16px 72px",
        }}
      >
        <div style={{ position: "relative", width: "min(560px, 100%)" }}>
          {/* Peeking Cupid Kitten perched over the top-right corner of the Valentine postcard */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -72,
              right: 14,
              zIndex: 4,
              animation: "vk-settle 0.5s 0.16s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            <span
              style={{
                position: "absolute",
                right: "100%",
                top: 12,
                marginRight: 6,
                padding: "5px 12px",
                background: COLORS.postcard,
                border: `2px solid ${COLORS.line}`,
                borderRadius: 16,
                fontFamily: "var(--vk-hand)",
                fontWeight: 600,
                fontSize: 17,
                color: COLORS.ink,
                whiteSpace: "nowrap",
                boxShadow: "2px 3px 0 rgba(154, 39, 65, 0.14)",
                transform: "rotate(-4deg)",
              }}
            >
              {selection.choice ? "yay! ♥" : "pick our day ♡"}
            </span>
            <div style={{ position: "relative", width: 88, animation: "vk-wave 2.8s ease-in-out infinite", transformOrigin: "50% 100%" }}>
              <CupidWingsOverlay mood={selection.choice ? CatMood.Joy : CatMood.Idle} />
              <HeartHeadbandOverlay />
              <div style={{ position: "relative", zIndex: 2 }}>
                <Image src={DEFAULT_CAT_IMAGE} alt="" width={88} height={88} style={{ display: "block", width: 88, height: "auto" }} />
              </div>
            </div>
          </div>

          {/* Rose-cream Valentine Postcard */}
          <div
            style={{
              position: "relative",
              background: COLORS.postcard,
              width: "100%",
              borderRadius: 14,
              overflow: "hidden",
              animation: "vk-settle 0.45s cubic-bezier(.2,.9,.3,1.2) both",
              paddingBottom: 44,
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                border: `2.4px solid ${COLORS.line}`,
                borderRadius: 14,
                filter: "url(#vk-wobble)",
                boxShadow: "4px 5px 0 rgba(154, 39, 65, 0.16)",
                pointerEvents: "none",
                zIndex: 2,
              }}
            />

            {/* Delicate postcard header strip */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px clamp(18px, 5vw, 34px) 10px",
                borderBottom: `1.5px dashed ${COLORS.border}`,
                background: "linear-gradient(180deg, rgba(252, 226, 231, 0.55) 0%, rgba(255, 250, 248, 0) 100%)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--vk-print)",
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: COLORS.inkSoft,
                }}
              >
                valentine postcard · 02.14
              </span>
              <span
                aria-hidden="true"
                style={{
                  fontFamily: "var(--vk-hand)",
                  fontSize: 18,
                  fontWeight: 700,
                  color: COLORS.accent,
                  marginRight: 78,
                }}
              >
                for us ♡
              </span>
            </div>

            <div style={{ padding: "18px clamp(16px, 5.5vw, 38px) 0" }}>
              <PlanPolaroids photos={invite.plan.photos} />
              <PlanDetails plan={invite.plan} />

              {invite.timeSlots.length > 0 && (
                <>
                  <Prompt>which one works?</Prompt>
                  <p
                    style={{
                      textAlign: "center",
                      fontFamily: "var(--vk-print)",
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: COLORS.inkSoft,
                      margin: "-4px 0 12px",
                    }}
                  >
                    times in {tzLabel}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                    {invite.timeSlots.map((slot) => {
                      const w = formatInZone(slot.startsAt, invite.timezone);
                      return (
                        <PillButton key={slot.id} selected={selection.slotId === slot.id} onClick={() => selection.pickSlot(slot.id)}>
                          {w.weekdayShort.toLowerCase()} {w.date.toLowerCase()} · {w.time.toLowerCase()}
                        </PillButton>
                      );
                    })}
                  </div>
                </>
              )}

              {invite.allowCustomTime && (
                <>
                  <Prompt>{invite.timeSlots.length > 0 ? "or circle another day?" : "circle our day ♡"}</Prompt>
                  <HeartCalendar
                    selection={selection}
                    heartTick={heartTick}
                    onPickDate={(iso) => {
                      selection.pickDate(iso);
                      setHeartTick((n) => n + 1);
                    }}
                  />

                  <Prompt>what time?</Prompt>
                  <p
                    style={{
                      textAlign: "center",
                      fontFamily: "var(--vk-print)",
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: COLORS.inkSoft,
                      margin: "-4px 0 12px",
                    }}
                  >
                    times in {tzLabel}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                    {timesFor(invite.timeOfDay).map((value) => {
                      const past = selection.isTimePast(value);
                      return (
                        <PillButton
                          key={value}
                          disabled={past}
                          selected={!selection.slotId && selection.time === value}
                          onClick={() => selection.pickTime(value)}
                        >
                          {timeLabel(value)}
                        </PillButton>
                      );
                    })}
                  </div>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      marginTop: 14,
                      fontFamily: "var(--vk-hand)",
                      fontSize: 18,
                      color: COLORS.inkSoft,
                    }}
                  >
                    or another time:
                    <input
                      type="time"
                      min={selection.minTime}
                      value={selection.otherTime}
                      onChange={(e) => selection.typeOtherTime(e.target.value)}
                      style={{
                        fontFamily: "var(--vk-print)",
                        fontSize: 14,
                        fontWeight: 500,
                        fontVariantNumeric: "tabular-nums",
                        color: COLORS.ink,
                        background: COLORS.card,
                        border: `1.8px solid ${COLORS.line}`,
                        borderRadius: 9,
                        padding: "5px 10px",
                      }}
                    />
                  </label>
                  {selection.otherTimePast && (
                    <p
                      role="status"
                      style={{
                        textAlign: "center",
                        fontFamily: "var(--vk-hand)",
                        fontSize: 16,
                        color: COLORS.accent,
                        marginTop: 6,
                        marginBottom: 0,
                      }}
                    >
                      that time has already passed today — pick a later one
                    </p>
                  )}
                </>
              )}

              <div style={{ marginTop: 26 }}>
                <p
                  style={{
                    fontFamily: "var(--vk-hand)",
                    fontSize: 19,
                    color: COLORS.inkSoft,
                    marginBottom: 10,
                    textAlign: "center",
                  }}
                >
                  leave a little note? <span style={{ color: COLORS.inkFaint, fontSize: 15 }}>(optional)</span>
                </p>
                <div style={{ position: "relative" }}>
                  <textarea
                    aria-label="Leave a little note (optional)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={NOTE_MAX_LENGTH}
                    placeholder="e.g. can't wait — bringing my cutest outfit ♥"
                    rows={3}
                    style={{
                      width: "100%",
                      fontFamily: "var(--vk-hand)",
                      fontSize: 18,
                      color: COLORS.ink,
                      background: COLORS.card,
                      border: "none",
                      borderRadius: 12,
                      padding: "12px 16px",
                      resize: "none",
                      outline: "none",
                      lineHeight: 1.5,
                    }}
                  />
                  <WobblyBorder color={COLORS.line} shadow="none" />
                </div>
              </div>

              <div style={{ marginTop: 30, textAlign: "center" }}>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => selection.choice && onConfirm(selection.choice, note)}
                  style={{
                    fontFamily: "var(--vk-marker)",
                    cursor: ready ? "pointer" : "not-allowed",
                    background: COLORS.accent,
                    border: "none",
                    padding: "15px 36px",
                    fontSize: 20,
                    color: "#fff",
                    position: "relative",
                    borderRadius: 12,
                    opacity: ready ? 1 : 0.4,
                    transition: "transform 0.15s cubic-bezier(.2,.9,.3,1.3), opacity 0.15s ease",
                  }}
                >
                  <WobblyBorder color={COLORS.accent} shadow="3px 4px 0 rgba(152, 22, 48, 0.24)" />
                  {busy ? "saving…" : "yes, it's a date ♥"}
                </button>
                <div
                  aria-live="polite"
                  style={{
                    marginTop: 12,
                    fontSize: 15,
                    color: error ? COLORS.accent : COLORS.inkSoft,
                    minHeight: 22,
                    fontFamily: "var(--vk-hand)",
                  }}
                >
                  {pickHint(selection, invite, error)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Prompt({ children }: { children: string }) {
  return (
    <p
      style={{
        fontFamily: "var(--vk-hand)",
        fontWeight: 600,
        fontSize: 22,
        color: COLORS.inkSoft,
        margin: "24px 0 10px",
        textAlign: "center",
      }}
    >
      {children}
    </p>
  );
}

const POLAROID_TILTS = [-1.4, 1.8, -1.6] as const;

/** Taped Polaroid snapshots of the Creator's planned spot(s). */
function PlanPolaroids({ photos }: { photos: PlanPhoto[] }) {
  if (photos.length === 0) return null;
  const [hero, ...others] = photos;
  if (!hero) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, marginBottom: 8 }}>
      {/* Hero Polaroid print taped at the top */}
      <figure
        style={{
          position: "relative",
          width: "min(360px, 100%)",
          background: COLORS.card,
          padding: "10px 10px 18px",
          borderRadius: 3,
          border: `1px solid ${COLORS.border}`,
          boxShadow: "0 10px 24px rgba(110, 26, 48, 0.12)",
          transform: "rotate(-1deg)",
          margin: "8px 0 0",
        }}
      >
        <TapeStrip
          width={82}
          height={20}
          style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%) rotate(-2deg)", zIndex: 3 }}
        />
        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10", overflow: "hidden", background: COLORS.blush }}>
          <Image
            src={hero.url}
            unoptimized={!isOptimizable(hero.url)}
            alt={hero.alt}
            fill
            sizes="(max-width: 560px) 92vw, 360px"
            style={{ objectFit: "cover" }}
          />
        </div>
        {hero.caption && (
          <figcaption
            style={{
              marginTop: 8,
              textAlign: "center",
              fontFamily: "var(--vk-hand)",
              fontSize: 18,
              color: COLORS.inkSoft,
              lineHeight: 1.15,
            }}
          >
            {hero.caption}
          </figcaption>
        )}
      </figure>

      {/* Secondary Polaroids side by side */}
      {others.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: others.length === 1 ? "minmax(0, 240px)" : "repeat(2, minmax(0, 1fr))",
            gap: 12,
            width: "100%",
            justifyContent: "center",
          }}
        >
          {others.map((photo, idx) => (
            <figure
              key={photo.url}
              style={{
                position: "relative",
                background: COLORS.card,
                padding: "7px 7px 14px",
                borderRadius: 3,
                border: `1px solid ${COLORS.border}`,
                boxShadow: "0 6px 16px rgba(110, 26, 48, 0.1)",
                transform: `rotate(${POLAROID_TILTS[(idx + 1) % POLAROID_TILTS.length]}deg)`,
                margin: 0,
              }}
            >
              <TapeStrip
                width={56}
                height={15}
                color="rgba(250, 224, 212, 0.78)"
                style={{ position: "absolute", top: -8, left: "50%", transform: "translateX(-50%) rotate(2deg)", zIndex: 3 }}
              />
              <div style={{ position: "relative", width: "100%", aspectRatio: "4 / 3", overflow: "hidden", background: COLORS.blush }}>
                <Image
                  src={photo.url}
                  unoptimized={!isOptimizable(photo.url)}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 560px) 44vw, 240px"
                  style={{ objectFit: "cover" }}
                />
              </div>
              {photo.caption && (
                <figcaption
                  style={{
                    marginTop: 6,
                    textAlign: "center",
                    fontFamily: "var(--vk-hand)",
                    fontSize: 16,
                    color: COLORS.inkSoft,
                    lineHeight: 1.15,
                  }}
                >
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

function PlanDetails({ plan }: { plan: Plan }) {
  const title = plan.activity ?? plan.place;
  const where = plan.activity ? plan.place : null;
  if (!title && !where && !plan.mapUrl && !plan.dressCode && !plan.notes) return null;

  const chip = {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: 999,
    background: COLORS.paper2,
    border: `1px solid ${COLORS.border}`,
    fontFamily: "var(--vk-hand)",
    fontSize: 17,
    color: COLORS.ink,
  } as const;

  return (
    <div style={{ textAlign: "center", margin: "18px 0 4px" }}>
      {title && (
        <h1
          style={{
            fontFamily: "var(--vk-hand)",
            fontWeight: 700,
            fontSize: "clamp(34px, 8.8vw, 48px)",
            color: COLORS.accent,
            lineHeight: 1.06,
            margin: 0,
          }}
        >
          {title}
        </h1>
      )}
      {(where || plan.mapUrl) && (
        <div style={{ marginTop: 8, fontFamily: "var(--vk-hand)", fontSize: 20, color: COLORS.inkSoft }}>
          {where}
          {plan.mapUrl && (
            <a
              href={plan.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                marginLeft: where ? 10 : 0,
                fontFamily: "var(--vk-marker)",
                fontSize: 13,
                color: COLORS.accent,
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              {where ? "map ↗" : "open in maps ↗"}
            </a>
          )}
        </div>
      )}
      {(plan.dressCode || plan.notes) && (
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
          {plan.dressCode && <span style={chip}>wear: {plan.dressCode}</span>}
          {plan.notes && <span style={{ ...chip, whiteSpace: "pre-line" }}>{plan.notes}</span>}
        </div>
      )}
    </div>
  );
}

/** Crisp 7-column calendar where tapping a day draws an animated hand-drawn red heart around the date. */
function HeartCalendar({
  selection,
  heartTick,
  onPickDate,
}: {
  selection: PlanSelection;
  heartTick: number;
  onPickDate: (iso: string) => void;
}) {
  const { calendar } = selection;

  const navButton = (label: string, delta: number, enabled: boolean) => (
    <button
      type="button"
      aria-label={delta < 0 ? "previous month" : "next month"}
      onClick={() => calendar.page(delta)}
      disabled={!enabled}
      style={{
        background: "none",
        border: "none",
        fontFamily: "var(--vk-print)",
        fontSize: 22,
        color: enabled ? COLORS.accent : COLORS.inkFaint,
        cursor: enabled ? "pointer" : "default",
        padding: "2px 12px",
        visibility: enabled ? "visible" : "hidden",
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      style={{
        background: COLORS.card,
        borderRadius: 10,
        border: `1.5px solid ${COLORS.border}`,
        padding: "14px 10px 12px",
        boxShadow: "0 4px 14px rgba(154, 39, 65, 0.06)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        {navButton("‹", -1, calendar.canGoBack)}
        <span
          style={{
            fontFamily: "var(--vk-print)",
            fontWeight: 700,
            fontSize: 13.5,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: COLORS.ink,
          }}
        >
          {MONTHS[calendar.month]} {calendar.year}
        </span>
        {navButton("›", 1, calendar.canGoForward)}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          borderTop: `1px solid ${COLORS.border}`,
          borderLeft: `1px solid ${COLORS.border}`,
        }}
      >
        {DAYS_OF_WEEK.map((d) => (
          <div
            key={d}
            style={{
              textAlign: "center",
              padding: "6px 2px",
              fontFamily: "var(--vk-print)",
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#fff",
              background: COLORS.accent,
              borderRight: `1px solid rgba(255, 255, 255, 0.22)`,
              borderBottom: `1px solid ${COLORS.accent}`,
            }}
          >
            {d}
          </div>
        ))}

        {calendar.cells.map((day, i) => {
          if (day === null) {
            return (
              <div
                key={`empty-${i}`}
                style={{
                  height: 38,
                  borderRight: `1px solid ${COLORS.border}`,
                  borderBottom: `1px solid ${COLORS.border}`,
                  background: "rgba(253, 242, 244, 0.35)",
                }}
              />
            );
          }
          const iso = isoDate(calendar.year, calendar.month, day);
          const isPast = iso < calendar.todayIso;
          const isToday = iso === calendar.todayIso;
          const isSelected = selection.date === iso;

          return (
            <button
              type="button"
              key={iso}
              disabled={isPast}
              aria-pressed={isSelected}
              aria-label={dateLabel(iso)}
              onClick={() => onPickDate(iso)}
              className={isPast ? undefined : "vk-day-btn"}
              style={{
                position: "relative",
                height: 38,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--vk-print)",
                fontSize: 13.5,
                fontWeight: isSelected ? 700 : 500,
                fontVariantNumeric: "tabular-nums",
                color: isPast ? COLORS.inkFaint : isSelected ? COLORS.accent : COLORS.ink,
                border: "none",
                borderRight: `1px solid ${COLORS.border}`,
                borderBottom: `1px solid ${COLORS.border}`,
                background: "transparent",
                cursor: isPast ? "default" : "pointer",
                padding: 0,
                WebkitTapHighlightColor: "transparent",
              }}
            >
              {day}
              {isSelected && <HeartDateCircle key={`${iso}-${heartTick}`} color={COLORS.accent} />}
              {isToday && !isSelected && (
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    bottom: 4,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: COLORS.accent,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
