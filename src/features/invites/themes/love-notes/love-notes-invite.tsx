"use client";

import { useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { AnswerKind } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import { BackgroundSong } from "../shared/background-song";
import { GRAIN } from "../shared/paper";
import { usePlanSelection } from "../shared/use-plan-selection";
import type { InviteThemeProps } from "../types";
import { MaybeLaterScreen, YesScreen } from "./answered-screens";
import { EnvelopeOpener } from "./envelope-opener";
import { scriptFont, serifFont } from "./fonts";
import { NotesSpread } from "./notes-spread";
import { CSS_VARIABLES, COLORS } from "./palette";
import { PlanSpread } from "./plan-spread";
import { RsvpSpread } from "./rsvp-spread";

const SPREADS = [
  { id: "notes", label: "01 · notes" },
  { id: "plan", label: "02 · plan" },
  { id: "rsvp", label: "03 · rsvp" },
] as const;

const SWIPE_THRESHOLD_PX = 48;

/**
 * Love Notes: a Valentine's Day wax-seal envelope opener that unfolds into a
 * 3-spread romantic zine ([LOVE NOTES] photo-booth strip, deep burgundy
 * "THIS REMINDS ME OF You" Song + Plan spread, and heart-circled Calendar RSVP).
 */
export function LoveNotesInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const selection = usePlanSelection(invite);

  // `sealBroken` starts BackgroundSong on the first wax-seal tap; `inZine` enters the 3-spread zine.
  const [sealBroken, setSealBroken] = useState(false);
  const [inZine, setInZine] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [note, setNote] = useState("");
  const [justAnswered, setJustAnswered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Stay quiet if the Invite was already answered before this visit.
  const song = invite.answer ? null : invite.song;

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(SPREADS.length - 1, next));
    setSpreadIndex(clamped);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchStartX.current = touch ? touch.clientX : null;
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    const touch = e.changedTouches[0];
    if (startX === null || !touch) return;
    const delta = touch.clientX - startX;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0 && spreadIndex < SPREADS.length - 1) goTo(spreadIndex + 1);
    if (delta > 0 && spreadIndex > 0) goTo(spreadIndex - 1);
  };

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
  } else if (!inZine) {
    screen = (
      <EnvelopeOpener
        invite={invite}
        onBreakSeal={() => setSealBroken(true)}
        onEnterZine={() => {
          setSealBroken(true);
          setInZine(true);
          if (typeof window !== "undefined") window.scrollTo(0, 0);
        }}
      />
    );
  } else {
    screen = (
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          minHeight: "100svh",
          width: "100%",
          backgroundColor: COLORS.burgundyDeep,
          backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 0%, #5b121c 0%, ${COLORS.burgundyDeep} 68%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "22px 14px 36px",
        }}
      >
        {/* Top zine page switcher pills */}
        <nav
          aria-label="Love Notes pages"
          style={{
            width: "min(430px, 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            marginBottom: 16,
          }}
        >
          {SPREADS.map((spread, idx) => {
            const active = idx === spreadIndex;
            return (
              <button
                key={spread.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => goTo(idx)}
                style={{
                  flex: 1,
                  padding: "8px 6px",
                  borderRadius: 999,
                  border: active ? "1px solid rgba(250, 244, 236, 0.45)" : "1px solid rgba(250, 244, 236, 0.14)",
                  background: active ? "rgba(250, 244, 236, 0.14)" : "rgba(24, 3, 7, 0.25)",
                  color: active ? COLORS.creamText : "rgba(250, 244, 236, 0.65)",
                  fontFamily: "var(--ln-mono)",
                  fontSize: 11,
                  letterSpacing: "0.06em",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {spread.label}
              </button>
            );
          })}
        </nav>

        {/* Active spread */}
        <div key={SPREADS[spreadIndex]?.id} className="ln-rise" style={{ width: "min(430px, 100%)", flex: 1 }}>
          {spreadIndex === 0 && <NotesSpread invite={invite} />}
          {spreadIndex === 1 && <PlanSpread invite={invite} />}
          {spreadIndex === 2 && (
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
          )}
        </div>

        {/* Visible bottom tap arrows */}
        <div
          style={{
            width: "min(430px, 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 18,
            gap: 12,
          }}
        >
          <button
            type="button"
            onClick={() => (spreadIndex === 0 ? setInZine(false) : goTo(spreadIndex - 1))}
            style={{
              padding: "10px 16px",
              borderRadius: 999,
              border: "1px solid rgba(250, 244, 236, 0.22)",
              background: "rgba(24, 3, 7, 0.35)",
              color: COLORS.creamText,
              fontFamily: "var(--ln-sans)",
              fontSize: 13.5,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {spreadIndex === 0 ? "← envelope" : "← prev"}
          </button>

          <span
            style={{
              fontFamily: "var(--ln-mono)",
              fontSize: 11,
              letterSpacing: "0.14em",
              color: "rgba(250, 244, 236, 0.65)",
            }}
          >
            {spreadIndex + 1} / {SPREADS.length}
          </span>

          {spreadIndex < SPREADS.length - 1 ? (
            <button
              type="button"
              onClick={() => goTo(spreadIndex + 1)}
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid rgba(250, 244, 236, 0.3)",
                background: COLORS.cream,
                color: COLORS.burgundyDeep,
                fontFamily: "var(--ln-sans)",
                fontSize: 13.5,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 6px 16px rgba(14, 2, 4, 0.3)",
              }}
            >
              {spreadIndex === 0 ? "our plan →" : "save the date →"}
            </button>
          ) : (
            <span style={{ width: 92 }} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${serifFont.variable} ${scriptFont.variable}`}
      style={{
        ...(CSS_VARIABLES as CSSProperties),
        minHeight: "100svh",
        width: "100%",
        flexShrink: 0,
        overflowX: "clip",
        color: COLORS.ink,
      }}
    >
      {screen}
      {song && <BackgroundSong song={song} playing={sealBroken} />}
      <style>{`
        @keyframes ln-rise {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes ln-seal-pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.055); }
        }
        @keyframes ln-heart-draw {
          from { stroke-dasharray: 140; stroke-dashoffset: 140; }
          to { stroke-dasharray: 140; stroke-dashoffset: 0; }
        }
        @keyframes ln-vinyl-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .ln-rise { animation: ln-rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-seal-pulse { animation: ln-seal-pulse 2.6s ease-in-out infinite; }
        .ln-heart-draw { animation: ln-heart-draw 0.42s ease-out both; }
        .ln-vinyl-spin { animation: ln-vinyl-spin 12s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ln-rise, .ln-seal-pulse, .ln-heart-draw, .ln-vinyl-spin { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
