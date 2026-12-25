"use client";

import { useState, type CSSProperties } from "react";
import { AnswerKind } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import { BackgroundSong } from "../shared/background-song";
import { GRAIN } from "../shared/paper";
import { usePlanSelection } from "../shared/use-plan-selection";
import type { InviteThemeProps } from "../types";
import { MaybeLaterScreen, YesScreen } from "./answered-screens";
import { CoverSpread } from "./cover-spread";
import { EnvelopeOpener } from "./envelope-opener";
import { markerFont, penFont, printFont } from "./fonts";
import { NotesSpread } from "./notes-spread";
import { CSS_VARIABLES, COLORS } from "./palette";
import { PlanSpread } from "./plan-spread";
import { RsvpSpread } from "./rsvp-spread";

/**
 * Love Notes: a rose-velvet wax-seal envelope that opens into one continuous
 * vertical-scroll Valentine's magazine (OUR LOVE cover, [LOVE NOTES] scrapbook
 * photo-booth sheet, spinning-vinyl Song & Plan spread, and crimson heart-circled
 * calendar RSVP), using Envelope's handmade Mansalva + Nanum Pen Script + Geist fonts.
 */
export function LoveNotesInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const selection = usePlanSelection(invite);

  const [sealBroken, setSealBroken] = useState(false);
  const [inBooklet, setInBooklet] = useState(false);
  const [note, setNote] = useState("");
  const [justAnswered, setJustAnswered] = useState(false);

  const song = invite.answer ? null : invite.song;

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
  } else if (!inBooklet) {
    screen = (
      <EnvelopeOpener
        invite={invite}
        onBreakSeal={() => setSealBroken(true)}
        onEnterZine={() => {
          setSealBroken(true);
          setInBooklet(true);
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
          backgroundColor: "#26070c",
          backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 8%, #4d1019 0%, #24060b 65%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "24px 16px 64px",
        }}
      >
        <div
          className="ln-rise"
          style={{
            width: "min(440px, 100%)",
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <CoverSpread invite={invite} />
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

          <div style={{ textAlign: "center", paddingTop: 4 }}>
            <button
              type="button"
              onClick={() => {
                setInBooklet(false);
                if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              style={{
                background: "none",
                border: "none",
                color: "rgba(250, 244, 236, 0.72)",
                fontFamily: "var(--ln-pen)",
                fontSize: 23,
                cursor: "pointer",
              }}
            >
              ← back to the envelope
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${markerFont.variable} ${penFont.variable} ${printFont.variable}`}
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
        .ln-rise { animation: ln-rise 0.48s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-seal-pulse { animation: ln-seal-pulse 2.6s ease-in-out infinite; }
        .ln-heart-draw { animation: ln-heart-draw 0.42s ease-out both; }
        .ln-vinyl-spin { animation: ln-vinyl-spin 11s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ln-rise, .ln-seal-pulse, .ln-heart-draw, .ln-vinyl-spin { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
