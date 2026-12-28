"use client";

import { useState, type CSSProperties } from "react";
import { AnswerKind } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import { BackgroundSong } from "../shared/background-song";
import { GRAIN } from "../shared/paper";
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
 * Love Notes: Ref #1 tilted rose-velvet wax-seal envelope opening onto a
 * deep oxblood desk holding 3 vertical-scroll Pinterest artifacts:
 * 1) [LOVE NOTES] kraft-backed binder sheet with clip & taped photo-booth strip (Ref #2)
 * 2) Deep oxblood "THIS REMINDS ME OF You" vinyl + scalloped stamp Plan & peeking cat (Ref #3 & #5)
 * 3) Vivid crimson Polaroid + heart-circled calendar RSVP card (Ref #5)
 */
export function LoveNotesInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const selection = usePlanSelection(invite);

  const [sealBroken, setSealBroken] = useState(false);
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
        onBreakSeal={() => setSealBroken(true)}
        onEnterZine={() => {
          setSealBroken(true);
          setOpened(true);
          if (typeof window !== "undefined") window.scrollTo(0, 0);
        }}
      />
    );
  } else {
    screen = (
      <div
        style={{
          minHeight: "100svh",
          width: "100%",
          backgroundColor: COLORS.deskOxblood,
          backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 8%, #541019 0%, ${COLORS.deskOxblood} 65%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "26px 16px 88px",
        }}
      >
        <div
          className="ln-rise"
          style={{
            width: "min(436px, 100%)",
            display: "flex",
            flexDirection: "column",
            gap: 30,
          }}
        >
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
        </div>
      </div>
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
      {song && <BackgroundSong song={song} playing={sealBroken} />}
      <style>{`
        @keyframes ln-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes ln-seal-pulse { 0%, 100% { transform: translate(-50%, -50%) scale(1); } 50% { transform: translate(-50%, -50%) scale(1.05); } }
        @keyframes ln-seal-pop { 0% { transform: translate(-50%, -50%) scale(1); } 36% { transform: translate(-50%, -50%) scale(1.13); } 100% { transform: translate(-50%, -50%) scale(0.95); } }
        @keyframes ln-wax-half-left { 0% { transform: translate(0, 0) rotate(0deg); } 42% { transform: translate(-11px, -4px) rotate(-13deg); } 100% { transform: translate(-7px, -2px) rotate(-9deg); } }
        @keyframes ln-wax-half-right { 0% { transform: translate(0, 0) rotate(0deg); } 42% { transform: translate(11px, 5px) rotate(14deg); } 100% { transform: translate(7px, 3px) rotate(10deg); } }
        @keyframes ln-wax-fleck-a { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(-16px, -18px) scale(0.4); } }
        @keyframes ln-wax-fleck-b { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(18px, -6px) scale(0.35); } }
        @keyframes ln-wax-fleck-c { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(-10px, 16px) scale(0.35); } }
        @keyframes ln-shutter-flash { 0% { opacity: 0.92; } 22% { opacity: 0.82; } 100% { opacity: 0; } }
        @keyframes ln-heart-draw { from { stroke-dasharray: 140; stroke-dashoffset: 140; } to { stroke-dasharray: 140; stroke-dashoffset: 0; } }
        @keyframes ln-heart-stamp { 0% { transform: scale(1.28) rotate(-7deg); opacity: 0.6; } 52% { transform: scale(0.93) rotate(2deg); opacity: 1; } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
        @keyframes ln-ink-ring { 0% { transform: scale(0.75); opacity: 0.52; } 100% { transform: scale(1.38); opacity: 0; } }
        @keyframes ln-vinyl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes ln-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ln-stamp-pop { from { opacity: 0; transform: translateY(14px) scale(0.92) rotate(-2deg); } to { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); } }
        .ln-rise { animation: ln-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-seal-pulse { animation: ln-seal-pulse 2.6s ease-in-out infinite; }
        .ln-seal-pop { animation: ln-seal-pop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .ln-wax-half-left { animation: ln-wax-half-left 0.52s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .ln-wax-half-right { animation: ln-wax-half-right 0.52s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .ln-wax-fleck-a { animation: ln-wax-fleck-a 0.46s ease-out both; }
        .ln-wax-fleck-b { animation: ln-wax-fleck-b 0.48s ease-out 0.03s both; }
        .ln-wax-fleck-c { animation: ln-wax-fleck-c 0.44s ease-out 0.04s both; }
        .ln-shutter-flash { animation: ln-shutter-flash 0.38s ease-out both; }
        .ln-heart-draw { animation: ln-heart-draw 0.38s ease-out both; }
        .ln-heart-stamp { animation: ln-heart-stamp 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both; transform-origin: center; }
        .ln-ink-ring { animation: ln-ink-ring 0.42s ease-out both; transform-origin: 24px 22px; }
        .ln-vinyl-spin { animation: ln-vinyl-spin 11s linear infinite; }
        .ln-backdrop-in { animation: ln-backdrop-in 0.2s ease-out both; }
        .ln-stamp-pop { animation: ln-stamp-pop 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-tab-cue { transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease; }
        .ln-tab-cue:hover { transform: translateY(-2px); filter: drop-shadow(0 11px 18px rgba(78, 22, 30, 0.22)); }
        .ln-tab-cue:active { transform: translateY(1px); }
        .ln-tab-arrow { transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .ln-tab-cue:hover .ln-tab-arrow, .ln-tab-cue:focus-visible .ln-tab-arrow { transform: translateX(3px); }
        .ln-strip-btn { transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease; }
        .ln-strip-btn:hover { transform: rotate(-5.6deg) translateY(-2px) !important; }
        .ln-strip-btn:active { transform: rotate(-6.8deg) scale(0.985) !important; }
        .ln-stamp-btn { transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease; }
        .ln-stamp-btn:hover { box-shadow: 0 14px 30px rgba(20, 3, 6, 0.46) !important; }
        .ln-stamp-btn:active { opacity: 0.96; }
        .ln-day-btn { transition: background-color 0.16s ease, transform 0.14s ease; }
        .ln-day-btn:hover { background-color: rgba(163, 13, 23, 0.05) !important; }
        .ln-day-btn:active { transform: scale(0.92); }
        .ln-seal-btn:hover { filter: brightness(1.015); }
        .ln-focus-light:focus-visible { outline: 2px solid ${COLORS.crimson}; outline-offset: 3px; }
        .ln-focus-dark:focus-visible { outline: 2px solid ${COLORS.goldCream}; outline-offset: 3px; }
        @media (prefers-reduced-motion: reduce) {
          .ln-rise, .ln-seal-pulse, .ln-seal-pop, .ln-wax-half-left, .ln-wax-half-right,
          .ln-wax-fleck-a, .ln-wax-fleck-b, .ln-wax-fleck-c, .ln-shutter-flash,
          .ln-heart-draw, .ln-heart-stamp, .ln-ink-ring, .ln-vinyl-spin,
          .ln-backdrop-in, .ln-stamp-pop { animation: none !important; }
          .ln-tab-cue, .ln-tab-arrow, .ln-strip-btn, .ln-stamp-btn, .ln-day-btn,
          .ln-tonearm, .ln-vinyl-disc, .ln-env-shell, .ln-env-flap, .ln-env-card,
          .ln-photo-img, .ln-seal-btn { transition: none !important; }
        }
      `}</style>
    </div>
  );
}
