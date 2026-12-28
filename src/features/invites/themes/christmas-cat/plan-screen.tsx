"use client";

import Image from "next/image";
import { useState } from "react";
import { isOptimizable } from "@/lib/media";
import type { PlanChoice } from "../../hooks/use-invite-answer";
import type { Plan, PlanPhoto, PublicInvite } from "../../types";
import { NOTE_MAX_LENGTH } from "../../utils/answer";
import { timesFor } from "../../utils/time-of-day";
import { formatInZone, MONTHS, parseIsoDate, timeLabel as sharedTimeLabel } from "../shared/format";
import { isoDate, usePlanSelection, type PlanSelection } from "../shared/use-plan-selection";
import { DEFAULT_CAT_IMAGE, SantaHatOverlay } from "./cat-illustration";
import { COLORS } from "./palette";
import { PillButton, WobbleFilter, WobblyBorder } from "./snowfall";

const DAYS_OF_WEEK = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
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
    return `${w.date.toLowerCase()} at ${w.time.toLowerCase()} — can't wait! ✦`;
  }
  if (selection.date && selection.time) return `${dateLabel(selection.date)} at ${timeLabel(selection.time)} — can't wait! ✦`;
  if (selection.date) return `${dateLabel(selection.date)} ✓ — now pick a time ↓`;
  if (selection.time) return `${timeLabel(selection.time)} ✓ — now pick a date ↑`;
  return invite.timeSlots.length > 0 ? "pick a time above ↑" : "pick a date & time above ↑";
}

type PlanScreenProps = {
  invite: PublicInvite;
  busy: boolean;
  error: string | null;
  onConfirm: (choice: PlanChoice, note: string) => void;
};

/** After Yes: the Plan on a wobbly winter paper card with the real Santa-hat kitten peeking over the edge. */
export function PlanScreen({ invite, busy, error, onConfirm }: PlanScreenProps) {
  const selection = usePlanSelection(invite);
  const [note, setNote] = useState("");
  const ready = Boolean(selection.choice) && !busy;

  return (
    <>
      <WobbleFilter />
      <div style={{ position: "relative", zIndex: 2, minHeight: "100vh", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "84px 16px 68px" }}>
        <div style={{ position: "relative", width: "min(600px, 100%)" }}>
          {/* Real Santa-hat kitten peeking over the top-right corner of the card */}
          <div aria-hidden="true" style={{ position: "absolute", top: -68, right: 14, zIndex: 3, animation: "xcat-settle 0.5s 0.18s cubic-bezier(.2,.9,.3,1.2) both" }}>
            <span
              style={{
                position: "absolute",
                right: "100%",
                top: 10,
                marginRight: 4,
                padding: "5px 11px",
                background: COLORS.card,
                border: `2px solid ${COLORS.line}`,
                borderRadius: 16,
                fontFamily: "var(--hand)",
                fontSize: 16,
                color: COLORS.ink,
                whiteSpace: "nowrap",
                transform: "rotate(-4deg)",
              }}
            >
              {selection.choice ? "yay! ♡" : "pick a time ♡"}
            </span>
            <div style={{ position: "relative", width: 88, animation: "xcat-wave 2.8s ease-in-out infinite", transformOrigin: "50% 100%" }}>
              <SantaHatOverlay />
              <Image src={DEFAULT_CAT_IMAGE} alt="" width={88} height={88} style={{ display: "block", width: 88, height: "auto" }} />
            </div>
          </div>

          <div
            style={{
              position: "relative",
              background: COLORS.paper,
              width: "100%",
              borderRadius: 14,
              overflow: "hidden",
              animation: "xcat-settle 0.45s cubic-bezier(.2,.9,.3,1.2) both",
              paddingBottom: 46,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                border: `2.4px solid ${COLORS.line}`,
                borderRadius: 14,
                filter: "url(#xcat-wobble)",
                boxShadow: "4px 5px 0 rgba(34, 56, 44, 0.14)",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />

            <PlanGallery photos={invite.plan.photos} />

            <div style={{ padding: "0 clamp(18px, 6vw, 42px)" }}>
              <PlanDetails plan={invite.plan} />

              {invite.timeSlots.length > 0 && (
                <>
                  <Prompt>which one works?</Prompt>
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
                  <Prompt>{invite.timeSlots.length > 0 ? "or another day?" : "when are you free?"}</Prompt>
                  <PlanCalendar selection={selection} />

                  <Prompt>what time?</Prompt>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                    {timesFor(invite.timeOfDay).map((value) => (
                      <PillButton key={value} selected={!selection.slotId && selection.time === value} onClick={() => selection.pickTime(value)}>
                        {timeLabel(value)}
                      </PillButton>
                    ))}
                  </div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      marginTop: 14,
                      fontFamily: "var(--hand)",
                      fontSize: 17,
                      color: COLORS.inkSoft,
                    }}
                  >
                    or another time:
                    <input
                      type="time"
                      value={selection.otherTime}
                      onChange={(e) => selection.typeOtherTime(e.target.value)}
                      style={{
                        fontFamily: "var(--marker)",
                        fontSize: 15,
                        color: COLORS.ink,
                        background: COLORS.paper,
                        border: `2px solid ${COLORS.line}`,
                        borderRadius: 9,
                        padding: "6px 10px",
                      }}
                    />
                  </label>
                </>
              )}

              <div style={{ marginTop: 26 }}>
                <p style={{ fontFamily: "var(--hand)", fontSize: 18, color: COLORS.inkSoft, marginBottom: 10, textAlign: "center" }}>
                  anything to add? <span style={{ color: COLORS.inkFaint, fontSize: 14 }}>(optional)</span>
                </p>
                <div style={{ position: "relative" }}>
                  <textarea
                    aria-label="Anything to add (optional)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={NOTE_MAX_LENGTH}
                    placeholder="e.g. can't wait — see you there :)"
                    rows={3}
                    style={{
                      width: "100%",
                      fontFamily: "var(--hand)",
                      fontSize: 17,
                      color: COLORS.ink,
                      background: COLORS.paper,
                      border: "none",
                      borderRadius: 11,
                      padding: "12px 16px",
                      resize: "none",
                      outline: "none",
                      lineHeight: 1.55,
                    }}
                  />
                  <WobblyBorder shadow="none" />
                </div>
              </div>

              <div style={{ marginTop: 30, textAlign: "center" }}>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => selection.choice && onConfirm(selection.choice, note)}
                  style={{
                    fontFamily: "var(--marker)",
                    cursor: ready ? "pointer" : "not-allowed",
                    background: COLORS.accent,
                    border: "none",
                    padding: "15px 38px",
                    fontSize: 20,
                    color: "#fff",
                    position: "relative",
                    borderRadius: 11,
                    opacity: ready ? 1 : 0.38,
                    transition: "transform 0.15s cubic-bezier(.2,.9,.3,1.3)",
                  }}
                >
                  <WobblyBorder color={COLORS.accent} shadow="3px 4px 0 rgba(155, 34, 30, 0.22)" />
                  {busy ? "saving…" : "it's a plan! ✦"}
                </button>
                <div
                  aria-live="polite"
                  style={{ marginTop: 12, fontSize: 14, color: error ? COLORS.accent : COLORS.inkSoft, minHeight: 20, fontFamily: "var(--hand)" }}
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
    <p style={{ fontFamily: "var(--hand)", fontSize: 18, color: COLORS.inkSoft, margin: "26px 0 10px", textAlign: "center" }}>
      {children}
    </p>
  );
}

function PlanGallery({ photos }: { photos: PlanPhoto[] }) {
  const [hero, ...others] = photos;
  if (!hero) return null;

  return (
    <div style={{ width: "100%" }}>
      <div style={{ width: "100%", height: 220, overflow: "hidden", position: "relative" }}>
        <Image
          src={hero.url}
          unoptimized={!isOptimizable(hero.url)}
          alt={hero.alt}
          fill
          sizes="(max-width: 600px) 100vw, 600px"
          style={{ objectFit: "cover" }}
        />
      </div>
      {others.length > 0 && (
        <div style={{ display: "flex", gap: 2, marginTop: 2 }}>
          {others.map((photo) => (
            <div key={photo.url} style={{ flex: 1, height: 140, overflow: "hidden", position: "relative" }}>
              <Image
                src={photo.url}
                unoptimized={!isOptimizable(photo.url)}
                alt={photo.alt}
                fill
                sizes="(max-width: 600px) 50vw, 300px"
                style={{ objectFit: "cover" }}
              />
              {photo.caption && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "22px 10px 7px",
                    background: "linear-gradient(transparent, rgba(16, 28, 22, 0.56))",
                    fontFamily: "var(--hand)",
                    fontSize: 14,
                    color: "rgba(255, 255, 255, 0.94)",
                    textAlign: "center",
                    pointerEvents: "none",
                  }}
                >
                  {photo.caption}
                </div>
              )}
            </div>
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

  const tag = {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: 999,
    background: COLORS.paper2,
    fontFamily: "var(--hand)",
    fontSize: 16,
    color: COLORS.ink,
  } as const;

  return (
    <div style={{ textAlign: "center", margin: "24px 0 0" }}>
      {title && (
        <h1 style={{ fontFamily: "var(--hand)", fontWeight: 700, fontSize: "clamp(34px, 9vw, 48px)", color: COLORS.accent, lineHeight: 1.05, margin: 0 }}>
          {title}
        </h1>
      )}
      {(where || plan.mapUrl) && (
        <div style={{ marginTop: 8, fontFamily: "var(--hand)", fontSize: 19, color: COLORS.inkSoft }}>
          {where}
          {plan.mapUrl && (
            <a
              href={plan.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginLeft: where ? 10 : 0, fontFamily: "var(--marker)", fontSize: 13, color: COLORS.accent2, textDecoration: "none" }}
            >
              {where ? "map ↗" : "open in maps ↗"}
            </a>
          )}
        </div>
      )}
      {(plan.dressCode || plan.notes) && (
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
          {plan.dressCode && <span style={tag}>wear: {plan.dressCode}</span>}
          {plan.notes && <span style={{ ...tag, whiteSpace: "pre-line" }}>{plan.notes}</span>}
        </div>
      )}
    </div>
  );
}

function PlanCalendar({ selection }: { selection: PlanSelection }) {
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
        fontFamily: "var(--hand)",
        fontSize: 22,
        color: enabled ? COLORS.ink : COLORS.inkFaint,
        cursor: enabled ? "pointer" : "default",
        padding: "0 12px",
        visibility: enabled ? "visible" : "hidden",
      }}
    >
      {label}
    </button>
  );

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
        {navButton("‹", -1, calendar.canGoBack)}
        <span style={{ fontFamily: "var(--hand)", fontSize: 21, color: COLORS.ink, minWidth: 150, textAlign: "center" }}>
          {monthName(calendar.month)} {calendar.year}
        </span>
        {navButton("›", 1, calendar.canGoForward)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }}>
        {DAYS_OF_WEEK.map((d) => (
          <div
            key={d}
            style={{
              textAlign: "center",
              fontSize: 10,
              color: COLORS.inkFaint,
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              padding: "3px 0 7px",
              fontFamily: "var(--marker)",
            }}
          >
            {d}
          </div>
        ))}
        {calendar.cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} style={{ aspectRatio: "1" }} />;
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
              onClick={() => selection.pickDate(iso)}
              style={{
                aspectRatio: "1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--hand)",
                fontSize: 17,
                color: isSelected ? "#fff" : isPast ? COLORS.inkFaint : COLORS.ink,
                borderRadius: 8,
                border: "none",
                cursor: isPast ? "default" : "pointer",
                background: isSelected ? COLORS.accent : "transparent",
                transform: isSelected ? "scale(1.1)" : undefined,
                boxShadow: isSelected ? "2px 3px 0 rgba(155, 34, 30, 0.22)" : undefined,
                transition: "background 0.1s, color 0.1s, transform 0.12s",
                position: "relative",
              }}
            >
              {day}
              {isToday && (
                <span
                  style={{
                    position: "absolute",
                    bottom: 3,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: isSelected ? "#fff" : COLORS.accent2,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
