"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { QuestionSegment } from "../../types";
import { MAYBE_LATER_AFTER_DODGES } from "../types";
import { HeartPawPrint, moodFor, ReactiveCupidCat } from "./cat-illustration";
import { CupidSquiggle, WobbleFilter, WobblyBorder } from "./ornaments";
import { COLORS } from "./palette";
import { useRunaway } from "./use-runaway";

const HOP_MS = 640;

type Paw = { id: number; left: number; top: number; rotate: number };
let pawId = 0;

const NO_LINES = [
  "cupid already aimed the arrow",
  "wait, the kitten brought flowers",
  "that button is shy on feb 14",
  "be my valentine, come on",
  "try the sweet red one instead",
  "the wings are literally fluttering for you",
  "one tap on yes — cupid promises",
];

type AskScreenProps = {
  question: QuestionSegment[];
  message: string | null;
  imageUrl: string | null;
  busy: boolean;
  error: string | null;
  onYesStart: () => void;
  onYes: () => void;
  onDodge: (count: number) => void;
  onMaybeLater: () => void;
};

export function AskScreen({
  question,
  message,
  imageUrl,
  busy,
  error,
  onYesStart,
  onYes,
  onDodge,
  onMaybeLater,
}: AskScreenProps) {
  const [promptText, setPromptText] = useState("cupid is waiting for your answer…");
  const lineIdx = useRef(0);
  const nextLine = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [reachingYes, setReachingYes] = useState(false);
  const [saidYes, setSaidYes] = useState(false);
  const [paws, setPaws] = useState<Paw[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      clearTimeout(nextLine.current);
      pending.forEach(clearTimeout);
    };
  }, []);

  const leaveHeartPaws = useCallback((from: DOMRect) => {
    const cx = from.left + from.width / 2;
    const cy = from.top + from.height / 2;
    const batch = [
      { id: ++pawId, left: cx - 24, top: cy - 6, rotate: -18 },
      { id: ++pawId, left: cx + 2, top: cy - 18, rotate: 16 },
    ];
    setPaws((prev) => [...prev, ...batch]);
    timers.current.push(
      setTimeout(() => setPaws((prev) => prev.filter((item) => !batch.some((b) => b.id === item.id))), 1700),
    );
  }, []);

  const onNoDodge = useCallback(
    (count: number, from: DOMRect | null) => {
      onDodge(count);
      if (from) leaveHeartPaws(from);
      setPromptText("");
      clearTimeout(nextLine.current);
      nextLine.current = setTimeout(() => {
        setPromptText(NO_LINES[lineIdx.current % NO_LINES.length] ?? "");
        lineIdx.current++;
      }, 110);
    },
    [onDodge, leaveHeartPaws],
  );

  const { ref: noRef, dodges, loose: noLoose, dodge, style: noStyle } = useRunaway(onNoDodge);

  const yesScale = Math.min(1 + dodges * 0.12, 1.9);
  const noShrink = Math.max(1 - dodges * 0.06, 0.54);
  const mood = moodFor({ dodges, reachingYes, saidYes });

  const sayYes = () => {
    if (saidYes) return;
    setSaidYes(true);
    onYesStart();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(setTimeout(onYes, reduced ? 0 : HOP_MS));
  };

  const reachProps = {
    onMouseEnter: () => setReachingYes(true),
    onMouseLeave: () => setReachingYes(false),
    onFocus: () => setReachingYes(true),
    onBlur: () => setReachingYes(false),
  };

  return (
    <>
      <WobbleFilter />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100svh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "42px 24px 36px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            width: "min(480px, 100%)",
          }}
        >
          {/* Small vintage Valentine notebook eyebrow */}
          <div
            aria-hidden="true"
            style={{
              fontFamily: "var(--vk-print)",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: COLORS.inkSoft,
              marginBottom: 42,
              opacity: 0.78,
            }}
          >
            feb 14 · special delivery ♡
          </div>

          <ReactiveCupidCat src={imageUrl} mood={mood} beat={dodges} width="min(266px, 66vw)" />

          <h1
            style={{
              fontFamily: "var(--vk-hand)",
              fontWeight: 700,
              fontSize: "clamp(40px, 8.2vw, 64px)",
              lineHeight: 1.12,
              color: COLORS.ink,
              position: "relative",
              zIndex: 3,
              margin: 0,
            }}
          >
            {question.map((segment, i) =>
              segment.emphasis ? (
                <span key={i} style={{ position: "relative", whiteSpace: "nowrap", color: COLORS.accent }}>
                  {segment.text}
                  <CupidSquiggle />
                </span>
              ) : (
                segment.text
              ),
            )}
          </h1>

          {message && (
            <p
              style={{
                marginTop: 20,
                marginBottom: 0,
                fontFamily: "var(--vk-hand)",
                fontSize: 22,
                lineHeight: 1.35,
                color: COLORS.inkSoft,
                whiteSpace: "pre-line",
              }}
            >
              {message}
            </p>
          )}

          <div
            aria-live="polite"
            style={{
              marginTop: 18,
              fontFamily: "var(--vk-marker)",
              fontSize: 16,
              color: COLORS.inkSoft,
              minHeight: 26,
              transition: "opacity 0.2s ease",
              opacity: promptText ? 1 : 0,
            }}
          >
            {promptText}
          </div>

          <div
            style={{
              marginTop: 26,
              position: "relative",
              height: 70,
              display: "flex",
              gap: 20,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={sayYes}
              disabled={busy}
              {...reachProps}
              style={{
                fontFamily: "var(--vk-marker)",
                cursor: "pointer",
                background: COLORS.accent,
                border: "none",
                padding: "14px 36px",
                fontSize: 21,
                color: "#fff",
                position: "relative",
                zIndex: 12,
                transform: `scale(${yesScale})`,
                transition: "transform 0.16s cubic-bezier(.2,.9,.3,1.3)",
                borderRadius: 12,
              }}
            >
              <WobblyBorder color={COLORS.accent} shadow="3px 4px 0 rgba(152, 22, 48, 0.26)" />
              yes!
            </button>

            <button
              type="button"
              ref={noRef}
              onMouseEnter={dodge}
              onClick={(e) => {
                e.preventDefault();
                dodge();
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                dodge();
              }}
              style={{
                fontFamily: "var(--vk-marker)",
                cursor: "pointer",
                background: COLORS.postcard,
                border: "none",
                fontSize: 21 * noShrink,
                padding: `${14 * noShrink}px ${34 * noShrink}px`,
                color: COLORS.ink,
                ...noStyle,
                zIndex: 20,
                touchAction: "none",
                transition: noLoose
                  ? "left 0.17s cubic-bezier(.2,.9,.3,1.3), top 0.17s cubic-bezier(.2,.9,.3,1.3), font-size 0.15s ease, padding 0.15s ease"
                  : undefined,
                borderRadius: 12,
              }}
            >
              <WobblyBorder color={COLORS.line} shadow="2px 3px 0 rgba(154, 39, 65, 0.14)" />
              no
            </button>
          </div>

          <div
            style={{
              marginTop: 20,
              fontSize: 13,
              color: COLORS.inkFaint,
              fontFamily: "var(--vk-marker)",
            }}
          >
            <span className="vk-hint-hover">hover &ldquo;no&rdquo; to see what happens ♡</span>
            <span className="vk-hint-touch">try tapping &ldquo;no&rdquo; ♡</span>
          </div>

          {dodges >= MAYBE_LATER_AFTER_DODGES && (
            <button
              type="button"
              onClick={onMaybeLater}
              disabled={busy}
              style={{
                marginTop: 18,
                background: "none",
                border: "none",
                padding: "8px 12px",
                fontFamily: "var(--vk-marker)",
                fontSize: 14,
                color: COLORS.inkSoft,
                textDecoration: "underline",
                textUnderlineOffset: 3,
                cursor: "pointer",
                animation: "vk-settle 0.4s cubic-bezier(.2,.9,.3,1.2) both",
              }}
            >
              maybe later
            </button>
          )}

          {error && (
            <p role="alert" style={{ marginTop: 8, fontSize: 13, color: COLORS.accent }}>
              {error}
            </p>
          )}
        </div>

        {/* Quiet desktop-only notebook margin doodles */}
        <div
          className="vk-margin-note"
          style={{
            position: "fixed",
            fontFamily: "var(--vk-marker)",
            color: COLORS.accent,
            fontSize: 14,
            lineHeight: 1.35,
            pointerEvents: "none",
            zIndex: 7,
            top: "18%",
            right: 32,
            transform: "rotate(3deg)",
            textAlign: "right",
          }}
        >
          cupid&apos;s arrow
          <br />
          never misses ♡
        </div>
        <div
          className="vk-margin-note"
          style={{
            position: "fixed",
            fontFamily: "var(--vk-marker)",
            color: COLORS.rose,
            fontSize: 13,
            lineHeight: 1.35,
            pointerEvents: "none",
            zIndex: 7,
            bottom: "22%",
            left: 28,
            transform: "rotate(-2.5deg)",
          }}
        >
          psst — the &ldquo;no&rdquo; button
          <br />
          is shy on feb 14
        </div>
      </div>

      {paws.map((paw) => (
        <HeartPawPrint key={paw.id} left={paw.left} top={paw.top} rotate={paw.rotate} />
      ))}
    </>
  );
}
