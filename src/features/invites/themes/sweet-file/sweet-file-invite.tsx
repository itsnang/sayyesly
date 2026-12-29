"use client";

import { useState, type CSSProperties } from "react";
import { AnswerKind } from "@/lib/enums";
import { safeHttpUrl } from "@/lib/validation";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import type { PublicInvite, Stop } from "../../types";
import { BackgroundSong } from "../shared/background-song";
import { GRAIN } from "../shared/paper";
import { useFirstTap } from "../shared/use-first-tap";
import { usePlanSelection } from "../shared/use-plan-selection";
import type { InviteThemeProps } from "../types";
import { MaybeLaterScreen, YesScreen } from "./answered-screens";
import { CalendarRsvp } from "./calendar-rsvp";
import { CoverFolder } from "./cover-folder";
import { labelFont } from "./fonts";
import { HorizontalPaperclip } from "./ornaments";
import { COLORS, CSS_VARIABLES, FONT } from "./palette";
import { StopFolder } from "./stop-folder";

function resolveStops(invite: PublicInvite): Stop[] {
  if (invite.plan.stops.length > 0) return invite.plan.stops;
  const { place, activity, mapUrl, photos } = invite.plan;
  if (!place && !activity && !mapUrl && photos.length === 0) return [];
  return [
    {
      title: activity?.trim() || place?.trim() || "Our Plan",
      line: null,
      time: null,
      description: null,
      place,
      mapUrl: safeHttpUrl(mapUrl),
      photos,
    },
  ];
}

/**
 * Sweet File: continuous vertical-scroll editorial stationery Invite.
 * 1) Matte charcoal + butter-yellow manila cover folder with clipped hand-drawn Polaroids
 * 2) Warm cream desk holding dusty slate-blue right-tabbed Stop folders & typewriter index cards
 * 3) Warm linen-cream hairline monthly calendar with crimson brush-script & hand-drawn ink ovals
 */
export function SweetFileInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const selection = usePlanSelection(invite);
  const [note, setNote] = useState("");
  const [justAnswered, setJustAnswered] = useState(false);

  const song = invite.answer ? null : invite.song;
  const tapped = useFirstTap(!!song);
  const stops = resolveStops(invite);
  const mascotStopIndex = stops.length > 1 ? 1 : 0;
  const hasWholeDayNotes = Boolean(invite.plan.dressCode || invite.plan.notes);

  let screen;
  if (answering.answer?.answer === AnswerKind.Yes) {
    screen = (
      <YesScreen
        answer={answering.answer}
        plan={invite.plan}
        timezone={invite.timezone}
        justAnswered={justAnswered}
      />
    );
  } else if (answering.answer?.answer === AnswerKind.MaybeLater) {
    screen = <MaybeLaterScreen justAnswered={justAnswered} />;
  } else {
    screen = (
      <main className="sf-rise" style={{ width: "100%", display: "flex", flexDirection: "column" }}>
        <CoverFolder invite={invite} stopCount={stops.length} />

        {/* Dusty slate-blue Stop Folders on warm buttery cream paper desk */}
        {(stops.length > 0 || hasWholeDayNotes) && (
          <section
            id="sweet-file-stops"
            aria-label="Date stops"
            style={{
              width: "100%",
              backgroundColor: COLORS.creamDesk,
              backgroundImage: GRAIN,
              padding: "42px 18px 48px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 38,
            }}
          >
            {stops.map((stop, idx) => (
              <StopFolder
                key={`${stop.title}-${idx}`}
                stop={stop}
                index={idx}
                total={stops.length}
                showMascot={idx === mascotStopIndex}
                dayPlan={
                  idx === stops.length - 1 && hasWholeDayNotes
                    ? { dressCode: invite.plan.dressCode, notes: invite.plan.notes }
                    : null
                }
              />
            ))}

            {stops.length === 0 && hasWholeDayNotes && (
              <div
                style={{
                  width: "min(410px, 100%)",
                  position: "relative",
                  backgroundColor: COLORS.cardWhite,
                  border: `1px solid ${COLORS.cardEdge}`,
                  borderRadius: 2,
                  padding: "22px 20px 20px 26px",
                  boxShadow: "0 8px 20px rgba(31, 29, 27, 0.1)",
                  fontFamily: FONT.typewriter,
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: COLORS.ink,
                }}
              >
                <HorizontalPaperclip style={{ position: "absolute", left: -14, top: 18 }} />
                {invite.plan.dressCode && (
                  <div>
                    <span style={{ color: COLORS.inkSoft }}>Wear : </span>
                    <strong>{invite.plan.dressCode}</strong>
                  </div>
                )}
                {invite.plan.notes && (
                  <div style={{ marginTop: invite.plan.dressCode ? 6 : 0, whiteSpace: "pre-line" }}>
                    <span style={{ color: COLORS.inkSoft }}>Note : </span>
                    {invite.plan.notes}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        <CalendarRsvp
          invite={invite}
          selection={selection}
          note={note}
          onNoteChange={setNote}
          busy={answering.busy}
          error={answering.error}
          onYes={async () => {
            if (!selection.choice) return;
            if (await answering.sayYes(selection.choice, note)) {
              setJustAnswered(true);
              if (typeof window !== "undefined") window.scrollTo(0, 0);
            }
          }}
          onMaybeLater={async () => {
            if (await answering.sayMaybeLater()) {
              setJustAnswered(true);
              if (typeof window !== "undefined") window.scrollTo(0, 0);
            }
          }}
        />
      </main>
    );
  }

  return (
    <div
      className={labelFont.variable}
      style={{
        ...(CSS_VARIABLES as CSSProperties),
        minHeight: "100svh",
        width: "100%",
        flexShrink: 0,
        overflowX: "clip",
        color: COLORS.ink,
        fontFamily: FONT.typewriter,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {screen}
      {song && <BackgroundSong song={song} playing={tapped} />}
      <style>{`
        @keyframes sf-rise {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes sf-oval-draw {
          from { stroke-dasharray: 290; stroke-dashoffset: 290; }
          to { stroke-dasharray: 290; stroke-dashoffset: 0; }
        }
        .sf-rise { animation: sf-rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .sf-oval-draw { animation: sf-oval-draw 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .sf-day-btn { transition: background-color 0.16s ease, transform 0.14s ease; }
        .sf-day-btn:hover { background-color: rgba(140, 27, 36, 0.05) !important; }
        .sf-day-btn:active { transform: scale(0.95); }
        .sf-cta { transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease; }
        .sf-cta:hover { transform: translateY(-1px); box-shadow: 0 11px 24px rgba(31, 29, 27, 0.22) !important; }
        .sf-cta:active { transform: translateY(1px); }
        .sf-focus:focus-visible { outline: 2px solid ${COLORS.crimson}; outline-offset: 3px; }
        @media (prefers-reduced-motion: reduce) {
          .sf-rise, .sf-oval-draw { animation: none !important; }
          .sf-day-btn, .sf-cta { transition: none !important; }
        }
      `}</style>
    </div>
  );
}
