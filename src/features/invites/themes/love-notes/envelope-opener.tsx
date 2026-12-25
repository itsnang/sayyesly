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
 * Opener: blush-rose velvet envelope sealed with a glossy burgundy wax seal.
 * Tapping the wax seal cracks it open, starts the Song, and slides out the cream
 * Valentine card with the Creator's question before stepping into the Love Notes zine.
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
        backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 35%, rgba(255, 250, 248, 0.65), rgba(235, 212, 207, 0.5))`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "28px 18px 40px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Faint vintage postmark stamp on the tabletop */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 26,
          right: "max(18px, 8vw)",
          border: "1px solid rgba(125, 20, 33, 0.16)",
          borderRadius: "50%",
          width: 78,
          height: 78,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: "rotate(12deg)",
          fontFamily: "var(--ln-mono)",
          fontSize: 8.5,
          letterSpacing: "0.14em",
          color: "rgba(125, 20, 33, 0.28)",
          textTransform: "uppercase",
          pointerEvents: "none",
        }}
      >
        <span>PAR AVION</span>
        <span style={{ fontSize: 11, fontWeight: 700, margin: "2px 0" }}>02·14</span>
        <span>FOR YOU</span>
      </div>

      {/* Editorial eyebrow */}
      <div
        style={{
          fontFamily: "var(--ln-mono)",
          fontSize: 11,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: COLORS.inkSoft,
          marginBottom: unsealed ? 24 : 34,
          textAlign: "center",
        }}
      >
        secret admirer society · 02.14
      </div>

      {/* Interactive Envelope + Sliding Cream Card */}
      <div
        style={{
          position: "relative",
          width: "min(340px, 92vw)",
          paddingTop: unsealed ? 148 : 34,
          transition: "padding-top 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "340 / 236",
            transform: unsealed ? "rotate(-1.5deg)" : "rotate(-3.5deg)",
            transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Soft drop shadow */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "12px 10px -10px",
              borderRadius: 12,
              background: "rgba(92, 24, 34, 0.22)",
              filter: "blur(18px)",
            }}
          />

          {/* Envelope back body */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 8,
              background: `linear-gradient(155deg, ${COLORS.velvetMid} 0%, ${COLORS.velvetDeep} 100%)`,
              backgroundImage: `${GRAIN}, linear-gradient(155deg, ${COLORS.velvetMid} 0%, ${COLORS.velvetDeep} 100%)`,
            }}
          />

          {/* Open top flap (behind the card once unsealed) */}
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
                stroke="rgba(130, 38, 48, 0.16)"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Cream Valentine card sliding out of the pocket (clicking it opens the magazine) */}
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
              minHeight: 196,
              backgroundColor: COLORS.cream,
              backgroundImage: GRAIN,
              borderRadius: 4,
              padding: "20px 18px 26px",
              boxShadow: "0 8px 24px rgba(68, 16, 24, 0.16)",
              border: "1px solid rgba(160, 128, 120, 0.22)",
              transform: unsealed ? "translateY(-118px) rotate(1.2deg)" : "translateY(8px) rotate(0deg)",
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
            <Rosebud width={48} />
            <p
              style={{
                fontFamily: "var(--ln-script)",
                fontSize: 19,
                color: COLORS.inkSoft,
                marginTop: 8,
                lineHeight: 1.25,
              }}
            >
              Roses are red, violets are blue…
            </p>
            <div
              aria-hidden="true"
              style={{
                width: "68%",
                height: 1,
                background: "rgba(92, 24, 34, 0.35)",
                margin: "10px 0 12px",
              }}
            />
            <h1
              style={{
                fontFamily: "var(--ln-script)",
                fontWeight: 600,
                fontSize: "clamp(24px, 6.8vw, 31px)",
                lineHeight: 1.18,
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
                    textDecorationColor: seg.emphasis ? "rgba(125, 20, 33, 0.4)" : undefined,
                    textUnderlineOffset: 5,
                  }}
                >
                  {seg.text}
                </span>
              ))}
            </h1>
          </div>

          {/* Front velvet pocket (left, right, and bottom folds) */}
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
            {/* Left fold */}
            <path d="M0 8 L156 124 L0 232 Z" fill="url(#ln-pocket-side)" />
            {/* Right fold */}
            <path d="M340 8 L184 124 L340 232 Z" fill="url(#ln-pocket-side)" />
            {/* Bottom fold */}
            <path
              d="M0 232 Q0 236 6 236 L334 236 Q340 236 340 232 L188 112 Q170 98 152 112 Z"
              fill="url(#ln-pocket-bottom)"
              stroke="rgba(130, 38, 48, 0.14)"
              strokeWidth="1"
            />
          </svg>

          {/* Stamped "Secret Admirer Society" on bottom flap */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: 18,
              left: 0,
              right: 0,
              zIndex: 4,
              textAlign: "center",
              pointerEvents: "none",
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 15,
              lineHeight: 1.15,
              color: COLORS.burgundyBright,
              opacity: 0.88,
            }}
          >
            Secret
            <br />
            Admirer Society
          </div>

          {/* Delicate red ribbon bow on right side flap */}
          <RibbonBow
            size={36}
            style={{
              position: "absolute",
              right: 26,
              top: "48%",
              zIndex: 4,
              pointerEvents: "none",
              opacity: 0.88,
            }}
          />

          {/* Vintage floral postage stamp tucked at top-right */}
          <VintageStamp
            width={58}
            style={{
              position: "absolute",
              right: -12,
              top: 14,
              transform: "rotate(13deg)",
              zIndex: 5,
              pointerEvents: "none",
            }}
          />

          {/* Interactive burgundy Wax Seal button */}
          <button
            type="button"
            onClick={unsealed ? onEnterZine : handleOpen}
            aria-label={unsealed ? "Open love notes" : "Tap the wax seal to open your love note"}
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
            <WaxSeal size={68} cracked={unsealed} />
          </button>
        </div>
      </div>

      {/* Action prompt below envelope */}
      <div style={{ marginTop: 34, textAlign: "center", minHeight: 62 }}>
        {!unsealed ? (
          <button
            type="button"
            onClick={handleOpen}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontSize: 20,
              color: COLORS.burgundy,
              padding: "8px 16px",
              letterSpacing: "0.02em",
            }}
          >
            tap the wax seal to open ✦
          </button>
        ) : (
          <button
            type="button"
            onClick={onEnterZine}
            className="ln-rise"
            style={{
              background: COLORS.burgundy,
              color: COLORS.creamText,
              border: "1px solid rgba(250, 244, 236, 0.2)",
              borderRadius: 999,
              padding: "13px 28px",
              fontFamily: "var(--ln-sans)",
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "0.02em",
              cursor: "pointer",
              boxShadow: "0 10px 24px rgba(89, 17, 27, 0.28)",
            }}
          >
            open love notes →
          </button>
        )}
      </div>
    </div>
  );
}
