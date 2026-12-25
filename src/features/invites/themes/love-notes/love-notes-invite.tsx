"use client";

import { useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { AnswerKind } from "@/lib/enums";
import { useInviteAnswer } from "../../hooks/use-invite-answer";
import { BackgroundSong } from "../shared/background-song";
import { GRAIN } from "../shared/paper";
import { usePlanSelection } from "../shared/use-plan-selection";
import type { InviteThemeProps } from "../types";
import { MaybeLaterScreen, YesScreen } from "./answered-screens";
import { CoverSpread } from "./cover-spread";
import { EnvelopeOpener } from "./envelope-opener";
import { scriptFont, serifFont } from "./fonts";
import { NotesSpread } from "./notes-spread";
import { CSS_VARIABLES, COLORS } from "./palette";
import { PlanSpread } from "./plan-spread";
import { RsvpSpread } from "./rsvp-spread";

const PAGES = ["cover", "notes", "plan", "rsvp"] as const;
const SWIPE_THRESHOLD_PX = 46;

/**
 * Love Notes: a rose-velvet wax-seal envelope that opens into a physical
 * 4-page editorial couple's magazine (OUR LOVE cover, [LOVE NOTES] scrapbook
 * photo-booth sheet, spinning-vinyl Song & Plan spread, and crimson heart-circled
 * calendar RSVP). No SaaS tabs — pure tactile stationery & 3D page turns.
 */
export function LoveNotesInvite(props: InviteThemeProps) {
  const { invite } = props;
  const answering = useInviteAnswer(props);
  const selection = usePlanSelection(invite);

  const [sealBroken, setSealBroken] = useState(false);
  const [inBooklet, setInBooklet] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [turnDir, setTurnDir] = useState<"next" | "prev">("next");
  const [note, setNote] = useState("");
  const [justAnswered, setJustAnswered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const song = invite.answer ? null : invite.song;

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(PAGES.length - 1, next));
    setTurnDir(clamped >= pageIndex ? "next" : "prev");
    setPageIndex(clamped);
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
    if (delta < 0 && pageIndex < PAGES.length - 1) goTo(pageIndex + 1);
    if (delta > 0 && pageIndex > 0) goTo(pageIndex - 1);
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
  } else if (!inBooklet) {
    screen = (
      <EnvelopeOpener
        invite={invite}
        onBreakSeal={() => setSealBroken(true)}
        onEnterZine={() => {
          setSealBroken(true);
          setInBooklet(true);
          setPageIndex(0);
          if (typeof window !== "undefined") window.scrollTo(0, 0);
        }}
      />
    );
  } else {
    const remainingPages = PAGES.length - 1 - pageIndex;
    screen = (
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          minHeight: "100svh",
          width: "100%",
          backgroundColor: "#26070c",
          backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 18%, #4d1019 0%, #24060b 72%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "26px 18px 34px",
        }}
      >
        {/* Physical Magazine Book Container with stacked page edges */}
        <div
          style={{
            position: "relative",
            width: "min(416px, 100%)",
            perspective: "1400px",
          }}
        >
          {/* Stacked cream paper thickness visible on the right edge */}
          {remainingPages > 0 && (
            <>
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 6,
                  bottom: 6,
                  right: -5,
                  width: 10,
                  borderRadius: "0 4px 4px 0",
                  background: "repeating-linear-gradient(90deg, #f3ebdf 0 1.5px, #d9cbb8 1.5px 3px)",
                  boxShadow: "4px 8px 18px rgba(0, 0, 0, 0.45)",
                }}
              />
              {remainingPages > 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: 10,
                    bottom: 10,
                    right: -9,
                    width: 8,
                    borderRadius: "0 4px 4px 0",
                    background: "repeating-linear-gradient(90deg, #e9dfd0 0 1.5px, #cbbba6 1.5px 3px)",
                    boxShadow: "4px 10px 20px rgba(0, 0, 0, 0.38)",
                  }}
                />
              )}
            </>
          )}

          {/* Active animated magazine page */}
          <div
            key={PAGES[pageIndex]}
            className={turnDir === "next" ? "ln-page-next" : "ln-page-prev"}
            style={{ position: "relative", zIndex: 2, transformOrigin: "left center" }}
          >
            {pageIndex === 0 && <CoverSpread invite={invite} onTurnNext={() => goTo(1)} />}
            {pageIndex === 1 && <NotesSpread invite={invite} />}
            {pageIndex === 2 && <PlanSpread invite={invite} />}
            {pageIndex === 3 && (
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
        </div>

        {/* Minimal printed-magazine folio navigation (no SaaS buttons) */}
        <div
          style={{
            width: "min(416px, 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 18,
            paddingInline: 4,
          }}
        >
          <button
            type="button"
            onClick={() => (pageIndex === 0 ? setInBooklet(false) : goTo(pageIndex - 1))}
            style={{
              background: "none",
              border: "none",
              padding: "6px 4px",
              color: "rgba(250, 244, 236, 0.8)",
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            {pageIndex === 0 ? "← envelope" : "← back"}
          </button>

          <span
            style={{
              fontFamily: "var(--ln-mono)",
              fontSize: 10.5,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(250, 244, 236, 0.56)",
            }}
          >
            page 0{pageIndex + 1} / 0{PAGES.length}
          </span>

          {pageIndex < PAGES.length - 1 ? (
            <button
              type="button"
              onClick={() => goTo(pageIndex + 1)}
              style={{
                background: "none",
                border: "none",
                borderBottom: "1px solid rgba(245, 215, 184, 0.65)",
                padding: "4px 2px",
                color: "#f5d7b8",
                fontFamily: "var(--ln-serif)",
                fontStyle: "italic",
                fontSize: 16.5,
                cursor: "pointer",
              }}
            >
              turn page →
            </button>
          ) : (
            <span style={{ width: 76 }} />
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
        @keyframes ln-page-next {
          from { opacity: 0; transform: rotateY(-16deg) translateX(18px); }
          to { opacity: 1; transform: rotateY(0deg) translateX(0); }
        }
        @keyframes ln-page-prev {
          from { opacity: 0; transform: rotateY(14deg) translateX(-18px); }
          to { opacity: 1; transform: rotateY(0deg) translateX(0); }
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
        .ln-page-next { animation: ln-page-next 0.46s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-page-prev { animation: ln-page-prev 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ln-seal-pulse { animation: ln-seal-pulse 2.6s ease-in-out infinite; }
        .ln-heart-draw { animation: ln-heart-draw 0.42s ease-out both; }
        .ln-vinyl-spin { animation: ln-vinyl-spin 11s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ln-rise, .ln-page-next, .ln-page-prev, .ln-seal-pulse, .ln-heart-draw, .ln-vinyl-spin { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
