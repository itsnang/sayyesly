"use client";

import { useState, type CSSProperties } from "react";
import { AnswerKind } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import { BackgroundSong } from "../shared/background-song";
import { usePlanSelection } from "../shared/use-plan-selection";
import type { InviteThemeProps } from "../types";
import { MaybeLaterScreen, YesScreen } from "./answered-screens";
import { EnvelopeOpener } from "./envelope-opener";
import { handFont, markerFont, printFont } from "./fonts";
import { NotesSpread } from "./notes-spread";
import { CSS_VARIABLES, COLORS } from "./palette";
import { PlanSpread } from "./plan-spread";
import { RsvpSpread } from "./rsvp-spread";

/**
 * Love Notes: sealed blush-velvet envelope (one click opens directly into the
 * full-bleed editorial scrapbook spreads — intact heart seal, never cracked):
 * 1) Kraft-backed [LOVE NOTES] binder sheet & 4-cut photo-booth strip
 * 2) Full-bleed oxblood vinyl turntable & scalloped postage-stamp Plan collage + peeking cat
 * 3) Full-bleed crimson Polaroid & hand-drawn sketchbook calendar RSVP
 */
export function LoveNotesInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const selection = usePlanSelection(invite);

  const [opened, setOpened] = useState(false);
  const [note, setNote] = useState("");
  const [justAnswered, setJustAnswered] = useState(false);

  const song = invite.answer ? null : invite.song;

  let screen;
  if (answering.answer?.answer === AnswerKind.Yes) {
    screen = <YesScreen answer={answering.answer} plan={invite.plan} timezone={invite.timezone} justAnswered={justAnswered} />;
  } else if (answering.answer?.answer === AnswerKind.MaybeLater) {
    screen = <MaybeLaterScreen justAnswered={justAnswered} />;
  } else if (!opened) {
    screen = (
      <EnvelopeOpener
        invite={invite}
        onOpenEnvelope={() => {
          setOpened(true);
          if (typeof window !== "undefined") window.scrollTo(0, 0);
        }}
      />
    );
  } else {
    screen = (
      <main className="ln-rise" style={{ width: "100%", display: "flex", flexDirection: "column" }}>
        <NotesSpread invite={invite} />
        <PlanSpread invite={invite} />
        <RsvpSpread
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
      className={`${handFont.variable} ${markerFont.variable} ${printFont.variable}`}
      style={{
        ...(CSS_VARIABLES as CSSProperties),
        minHeight: "100svh",
        width: "100%",
        flexShrink: 0,
        overflowX: "clip",
        color: COLORS.ink,
        fontFamily: "var(--ln-print)",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {screen}
      {song && <BackgroundSong song={song} playing={opened} />}
      <style>{`
        @keyframes ln-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes ln-seal-pulse { 0%, 100% { transform: translate(-50%, -50%) scale(1); } 50% { transform: translate(-50%, -50%) scale(1.045); } }
        @keyframes ln-shutter-flash { 0% { opacity: 0.92; } 22% { opacity: 0.82; } 100% { opacity: 0; } }
        @keyframes ln-heart-draw { from { stroke-dasharray: 140; stroke-dashoffset: 140; } to { stroke-dasharray: 140; stroke-dashoffset: 0; } }
        @keyframes ln-heart-stamp { 0% { transform: scale(1.26) rotate(-7deg); opacity: 0.6; } 52% { transform: scale(0.93) rotate(2deg); opacity: 1; } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
        @keyframes ln-ink-ring { 0% { transform: scale(0.75); opacity: 0.46; } 100% { transform: scale(1.36); opacity: 0; } }
        @keyframes ln-vinyl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes ln-eq-bar { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
        @keyframes ln-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ln-stamp-pop { from { opacity: 0; transform: translateY(14px) scale(0.92) rotate(-2deg); } to { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); } }
        .ln-rise { animation: ln-rise 0.48s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-seal-pulse { animation: ln-seal-pulse 2.8s ease-in-out infinite; }
        .ln-shutter-flash { animation: ln-shutter-flash 0.38s ease-out both; }
        .ln-heart-draw { animation: ln-heart-draw 0.38s ease-out both; }
        .ln-heart-stamp { animation: ln-heart-stamp 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both; transform-origin: center; }
        .ln-ink-ring { animation: ln-ink-ring 0.42s ease-out both; transform-origin: 24px 22px; }
        .ln-vinyl-spin { animation: ln-vinyl-spin 11s linear infinite; }
        .ln-eq-a { animation: ln-eq-bar 0.72s ease-in-out infinite; transform-origin: bottom; }
        .ln-eq-b { animation: ln-eq-bar 0.56s ease-in-out 0.18s infinite; transform-origin: bottom; }
        .ln-eq-c { animation: ln-eq-bar 0.84s ease-in-out 0.34s infinite; transform-origin: bottom; }
        .ln-backdrop-in { animation: ln-backdrop-in 0.2s ease-out both; }
        .ln-stamp-pop { animation: ln-stamp-pop 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-env-btn:hover .ln-env-shell { transform: rotate(-5.5deg) translateY(-3px) !important; }
        .ln-strip-btn { transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease; }
        .ln-strip-btn:hover { transform: rotate(-4.8deg) translateY(-2px) !important; }
        .ln-strip-btn:active { transform: rotate(-6deg) scale(0.985) !important; }
        .ln-stamp-btn { transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease; }
        .ln-stamp-btn:hover { transform: translateY(-3px) scale(1.015) !important; box-shadow: 0 16px 34px rgba(14, 2, 4, 0.46) !important; }
        .ln-stamp-btn:active { opacity: 0.96; }
        .ln-day-btn { transition: background-color 0.16s ease, transform 0.14s ease; }
        .ln-day-btn:hover { background-color: rgba(163, 13, 23, 0.05) !important; }
        .ln-day-btn:active { transform: scale(0.92); }
        .ln-chip-btn { transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .ln-chip-btn:hover { transform: translateY(-1.5px) rotate(-0.8deg); }
        .ln-chip-btn:active { transform: scale(0.96); }
        .ln-seal-btn:hover { transform: translateY(-1.5px); }
        .ln-focus-light:focus-visible { outline: 2px solid ${COLORS.crimson}; outline-offset: 3px; }
        .ln-focus-dark:focus-visible { outline: 2px solid ${COLORS.goldCream}; outline-offset: 3px; }
        @media (prefers-reduced-motion: reduce) {
          .ln-rise, .ln-seal-pulse, .ln-shutter-flash,
          .ln-heart-draw, .ln-heart-stamp, .ln-ink-ring, .ln-vinyl-spin,
          .ln-eq-a, .ln-eq-b, .ln-eq-c, .ln-backdrop-in, .ln-stamp-pop { animation: none !important; }
          .ln-env-shell, .ln-strip-btn, .ln-stamp-btn, .ln-day-btn, .ln-chip-btn,
          .ln-tonearm, .ln-vinyl-disc, .ln-photo-img, .ln-seal-btn { transition: none !important; }
        }
      `}</style>
    </div>
  );
}
