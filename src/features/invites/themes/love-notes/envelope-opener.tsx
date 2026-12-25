"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { RibbonBow, Rosebud, VintageStamp, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

type EnvelopeOpenerProps = {
  invite: PublicInvite;
  onBreakSeal: () => void;
  onEnterZine: () => void;
};

/**
 * Blush-velvet envelope with a burgundy wax seal. Tapping the seal lifts the flap
 * and slides out the Valentine card; tapping the card (or link below) opens the letter.
 */
export function EnvelopeOpener({ invite, onBreakSeal, onEnterZine }: EnvelopeOpenerProps) {
  const [unsealed, setUnsealed] = useState(false);

  const handleOpen = () => {
    if (unsealed) return;
    setUnsealed(true);
    onBreakSeal();
  };

  return (
    <div
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.blushBg,
        backgroundImage: GRAIN,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px 64px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "min(336px, 90vw)",
          paddingTop: unsealed ? 148 : 24,
          transition: "padding-top 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "340 / 236",
            transform: unsealed ? "rotate(-1deg)" : "rotate(-3deg)",
            transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "12px 10px -10px",
              borderRadius: 12,
              background: "rgba(92, 24, 34, 0.2)",
              filter: "blur(16px)",
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 8,
              backgroundImage: `${GRAIN}, linear-gradient(155deg, ${COLORS.velvetMid} 0%, ${COLORS.velvetDeep} 100%)`,
            }}
          />

          {/* Top flap */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: "58%",
              transformOrigin: "top center",
              transform: unsealed ? "rotateX(168deg)" : "rotateX(0deg)",
              transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
              zIndex: unsealed ? 1 : 4,
              pointerEvents: "none",
            }}
          >
            <svg viewBox="0 0 340 138" width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block" }}>
              <defs>
                <linearGradient id="ln-flap-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={COLORS.velvetHighlight} />
                  <stop offset="55%" stopColor={COLORS.velvet} />
                  <stop offset="100%" stopColor={COLORS.velvetMid} />
                </linearGradient>
              </defs>
              <path
                d="M2 4 Q2 0 6 0 L334 0 Q338 0 338 4 L179 128 Q170 135 161 128 Z"
                fill="url(#ln-flap-grad)"
                stroke="rgba(130, 38, 48, 0.14)"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Sliding cream card */}
          <div
            role={unsealed ? "button" : undefined}
            tabIndex={unsealed ? 0 : undefined}
            onClick={unsealed ? onEnterZine : undefined}
            onKeyDown={
              unsealed
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onEnterZine();
                    }
                  }
                : undefined
            }
            style={{
              position: "absolute",
              left: "6%",
              right: "6%",
              bottom: "16%",
              minHeight: 192,
              backgroundColor: COLORS.cream,
              backgroundImage: GRAIN,
              borderRadius: 4,
              padding: "20px 18px 24px",
              boxShadow: "0 8px 24px rgba(68, 16, 24, 0.15)",
              border: "1px solid rgba(160, 128, 120, 0.2)",
              transform: unsealed ? "translateY(-116px) rotate(1deg)" : "translateY(8px)",
              opacity: unsealed ? 1 : 0.94,
              transition: "transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease",
              zIndex: 2,
              cursor: unsealed ? "pointer" : "default",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <Rosebud width={44} />
            <p style={{ fontFamily: "var(--ln-pen)", fontSize: 23, color: COLORS.inkSoft, marginTop: 6, lineHeight: 1.15 }}>
              Roses are red, violets are blue…
            </p>
            <div aria-hidden="true" style={{ width: "62%", height: 1, background: "rgba(92, 24, 34, 0.28)", margin: "8px 0 10px" }} />
            <h1
              style={{
                fontFamily: "var(--ln-marker)",
                fontWeight: 400,
                fontSize: "clamp(24px, 6.8vw, 30px)",
                lineHeight: 1.16,
                color: COLORS.burgundyDeep,
                margin: 0,
                textWrap: "balance",
              }}
            >
              {invite.question.map((seg, i) => (
                <span
                  key={i}
                  style={{
                    color: seg.emphasis ? COLORS.burgundyBright : COLORS.burgundyDeep,
                    textDecoration: seg.emphasis ? "underline" : undefined,
                    textDecorationColor: seg.emphasis ? "rgba(140, 26, 40, 0.38)" : undefined,
                    textUnderlineOffset: 5,
                  }}
                >
                  {seg.text}
                </span>
              ))}
            </h1>
          </div>

          {/* Front velvet pocket */}
          <svg
            viewBox="0 0 340 236"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", display: "block" }}
          >
            <defs>
              <linearGradient id="ln-pocket-side" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
              <linearGradient id="ln-pocket-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvetHighlight} />
                <stop offset="32%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
            </defs>
            <path d="M0 8 L156 124 L0 232 Z" fill="url(#ln-pocket-side)" />
            <path d="M340 8 L184 124 L340 232 Z" fill="url(#ln-pocket-side)" />
            <path
              d="M0 232 Q0 236 6 236 L334 236 Q340 236 340 232 L188 112 Q170 98 152 112 Z"
              fill="url(#ln-pocket-bottom)"
              stroke="rgba(130, 38, 48, 0.14)"
              strokeWidth="1"
            />
          </svg>

          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: 16,
              left: 0,
              right: 0,
              zIndex: 4,
              textAlign: "center",
              pointerEvents: "none",
              fontFamily: "var(--ln-pen)",
              fontSize: 21,
              lineHeight: 1.04,
              color: COLORS.burgundyBright,
              opacity: 0.85,
            }}
          >
            Secret
            <br />
            Admirer Society
          </div>

          <RibbonBow size={34} style={{ position: "absolute", right: 26, top: "48%", zIndex: 4, pointerEvents: "none", opacity: 0.85 }} />
          <VintageStamp width={54} style={{ position: "absolute", right: -10, top: 14, transform: "rotate(12deg)", zIndex: 5, pointerEvents: "none" }} />

          <button
            type="button"
            onClick={unsealed ? onEnterZine : handleOpen}
            aria-label={unsealed ? "Read the note" : "Tap the wax seal to open"}
            style={{
              position: "absolute",
              left: "50%",
              top: unsealed ? "53%" : "50%",
              transform: unsealed ? "translate(-50%, -50%) scale(0.9)" : "translate(-50%, -50%)",
              zIndex: 6,
              background: "none",
              border: "none",
              padding: 6,
              cursor: "pointer",
              transition: "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), top 0.4s ease",
            }}
            className={unsealed ? undefined : "ln-seal-pulse"}
          >
            <WaxSeal size={66} cracked={unsealed} />
          </button>
        </div>
      </div>

      <div style={{ marginTop: 30, textAlign: "center", minHeight: 54 }}>
        {!unsealed ? (
          <button
            type="button"
            onClick={handleOpen}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "var(--ln-pen)",
              fontSize: 25,
              color: COLORS.burgundy,
              padding: "6px 14px",
            }}
          >
            tap the wax seal to open
          </button>
        ) : (
          <button
            type="button"
            onClick={onEnterZine}
            className="ln-rise"
            style={{
              background: COLORS.burgundy,
              color: COLORS.creamText,
              border: "none",
              borderRadius: 999,
              padding: "11px 26px",
              fontFamily: "var(--ln-print)",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(89, 17, 27, 0.24)",
            }}
          >
            read inside →
          </button>
        )}
      </div>
    </div>
  );
}
