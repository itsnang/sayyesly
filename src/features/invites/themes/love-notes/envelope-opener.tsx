"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { FloralStamp, RibbonBow, Rosebud, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

type EnvelopeOpenerProps = {
  invite: PublicInvite;
  onOpenEnvelope: () => void;
};

/**
 * Band 1 — Sealed blush-velvet envelope with an intact whole-heart wax seal.
 * Clicking the envelope or wax seal gently presses the intact heart seal and
 * opens straight into the scrapbook (never splits/breaks the heart or leaves
 * an open envelope sitting above the spreads).
 */
export function EnvelopeOpener({ invite, onOpenEnvelope }: EnvelopeOpenerProps) {
  const [opening, setOpening] = useState(false);
  const recipient = invite.recipientName.trim();

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpenEnvelope();
    }, 240);
  };

  return (
    <section
      aria-label="Sealed love note"
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.blushTable,
        backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 34%, rgba(255, 250, 246, 0.72) 0%, rgba(246, 233, 228, 0) 68%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "max(44px, env(safe-area-inset-top)) 20px 68px",
        overflow: "hidden",
      }}
    >
      {/* Subtle editorial masthead above envelope */}
      <div
        style={{
          width: "min(400px, 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 32,
          paddingBottom: 10,
          borderBottom: "1px solid rgba(94, 21, 29, 0.12)",
          fontFamily: "var(--ln-print)",
          fontSize: 10.5,
          fontWeight: 600,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: COLORS.inkSoft,
        }}
      >
        <span>{recipient ? `for ${recipient}` : "love mail"}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>vol. i · 02.14</span>
      </div>

      {/* Whole sealed envelope is clickable so one tap opens the scrapbook directly */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open the sealed love note"
        className="ln-env-btn ln-focus-light"
        style={{
          position: "relative",
          width: "min(352px, 88vw)",
          padding: "28px 0 12px",
          background: "none",
          border: "none",
          cursor: "pointer",
          WebkitTapHighlightColor: "transparent",
          textAlign: "left",
        }}
      >
        <div
          className="ln-env-shell"
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "340 / 230",
            transform: opening ? "rotate(-4deg) scale(0.97)" : "rotate(-7deg)",
            opacity: opening ? 0.55 : 1,
            transition: "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease",
          }}
        >
          {/* Soft layered tabletop cast shadow */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "20px 10px -18px 16px",
              borderRadius: 12,
              background: "rgba(92, 30, 40, 0.22)",
              filter: "blur(20px)",
            }}
          />

          {/* Suede velvet envelope back */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 8,
              backgroundImage: `${GRAIN}, linear-gradient(150deg, ${COLORS.velvet} 0%, ${COLORS.velvetDeep} 100%)`,
              boxShadow: "inset 0 1px 0 rgba(255, 232, 236, 0.35)",
            }}
          />

          {/* Subtle cream letter card resting neatly inside the closed envelope */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "6%",
              right: "6%",
              top: 6,
              height: "52%",
              backgroundColor: "#faf4e8",
              backgroundImage: GRAIN,
              borderRadius: 3,
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              paddingTop: 10,
              zIndex: 2,
            }}
          >
            <Rosebud width={52} />
          </div>

          {/* Front suede velvet pocket folds */}
          <svg
            viewBox="0 0 340 230"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", display: "block" }}
          >
            <defs>
              <linearGradient id="ln-v-side-l" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvetLight} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
              <linearGradient id="ln-v-side-r" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetDeep} />
              </linearGradient>
              <linearGradient id="ln-v-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvetLight} />
                <stop offset="32%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
            </defs>
            <path d="M0 10 L148 124 L0 226 Z" fill="url(#ln-v-side-l)" />
            <path d="M340 10 L192 124 L340 226 Z" fill="url(#ln-v-side-r)" />
            <path
              d="M0 225 Q0 230 7 230 L333 230 Q340 230 340 225 L190 108 Q170 94 150 108 Z"
              fill="url(#ln-v-bottom)"
              stroke="rgba(124, 34, 46, 0.16)"
              strokeWidth="1"
            />
            <path
              d="M14 222 L154 114 Q170 102 186 114 L326 222"
              fill="none"
              stroke="rgba(255, 232, 236, 0.24)"
              strokeWidth="0.9"
            />
          </svg>

          {/* Closed diamond velvet top flap resting neatly down to the intact wax seal */}
          <svg
            viewBox="0 0 340 146"
            width="100%"
            height="62%"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              zIndex: 4,
              pointerEvents: "none",
              display: "block",
              filter: "drop-shadow(0 6px 10px rgba(76, 18, 26, 0.16))",
            }}
          >
            <defs>
              <linearGradient id="ln-velvet-flap" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvetLight} />
                <stop offset="52%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
            </defs>
            <path
              d="M4 3 Q4 0 8 0 L332 0 Q336 0 336 3 L180 137 Q170 145 160 137 Z"
              fill="url(#ln-velvet-flap)"
              stroke="rgba(124, 34, 46, 0.16)"
              strokeWidth="1"
            />
          </svg>

          {/* Staggered "Secret / Admirer / Society" postal mark below wax seal */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: 14,
              left: 0,
              right: 0,
              zIndex: 4,
              textAlign: "center",
              pointerEvents: "none",
              fontFamily: "var(--ln-editorial)",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: 13.5,
              letterSpacing: "0.02em",
              lineHeight: 1.08,
              color: "#94111d",
            }}
          >
            <span style={{ display: "block", transform: "translateX(-14px)" }}>Secret</span>
            <span style={{ display: "block" }}>Admirer</span>
            <span style={{ display: "block", transform: "translateX(14px)" }}>Society</span>
          </div>

          <RibbonBow size={32} style={{ position: "absolute", right: 26, top: "48%", zIndex: 5, pointerEvents: "none" }} />
          <FloralStamp width={64} style={{ position: "absolute", right: -16, top: 6, transform: "rotate(22deg)", zIndex: 5, pointerEvents: "none" }} />

          {/* Intact whole-heart glossy burgundy Wax Seal (gently presses, never breaks!) */}
          <span
            aria-hidden="true"
            className="ln-seal-pulse"
            style={{
              position: "absolute",
              left: "50%",
              top: "54%",
              transform: "translate(-50%, -50%)",
              zIndex: 6,
              display: "block",
            }}
          >
            <WaxSeal size={62} pressed={opening} />
          </span>
        </div>
      </button>

      <div style={{ marginTop: 32, textAlign: "center" }}>
        <button
          type="button"
          onClick={handleOpen}
          className="ln-focus-light"
          style={{
            background: "none",
            borderTop: "none",
            borderRight: "none",
            borderLeft: "none",
            borderBottom: "1px solid rgba(94, 21, 29, 0.3)",
            cursor: "pointer",
            fontFamily: "var(--ln-marker)",
            fontSize: 15.5,
            letterSpacing: "0.04em",
            color: COLORS.oxblood,
            padding: "6px 14px",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          tap to open envelope
        </button>
      </div>
    </section>
  );
}
