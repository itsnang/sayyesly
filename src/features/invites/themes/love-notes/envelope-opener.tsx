"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { FloralStamp, RibbonBow, Rosebud, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

type EnvelopeOpenerProps = {
  invite: PublicInvite;
  unsealed: boolean;
  onBreakSeal: () => void;
  onScrollToScrapbook: () => void;
};

/**
 * Band 1 — Tactile blush-velvet wax-seal envelope on warm blush tabletop.
 * Tapping the wax seal cracks it open, lifts the suede flap, raises the
 * cream cotton card, and unlocks the continuous vertical scrapbook below.
 */
export function EnvelopeOpener({
  invite,
  unsealed,
  onBreakSeal,
  onScrollToScrapbook,
}: EnvelopeOpenerProps) {
  const recipient = invite.recipientName.trim();

  return (
    <section
      aria-label="Sealed love note"
      style={{
        minHeight: unsealed ? "auto" : "100svh",
        width: "100%",
        backgroundColor: COLORS.blushTable,
        backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 34%, rgba(255, 250, 246, 0.72) 0%, rgba(246, 233, 228, 0) 68%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: unsealed
          ? "max(32px, env(safe-area-inset-top)) 20px 52px"
          : "max(44px, env(safe-area-inset-top)) 20px 68px",
        overflow: "hidden",
        transition: "padding 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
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
          marginBottom: unsealed ? 16 : 28,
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

      <div
        style={{
          position: "relative",
          width: "min(352px, 88vw)",
          paddingTop: unsealed ? 138 : 38,
          transition: "padding-top 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          className="ln-env-shell"
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "340 / 230",
            perspective: "980px",
            transform: unsealed ? "rotate(-4.5deg)" : "rotate(-7.5deg)",
            transition: "transform 0.68s cubic-bezier(0.22, 1, 0.36, 1)",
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

          {/* Tall diamond top flap (flips up smoothly in 3D behind card) */}
          <div
            aria-hidden="true"
            className="ln-env-flap"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: "62%",
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
              transform: unsealed ? "rotateX(176deg)" : "rotateX(0deg)",
              transition: unsealed
                ? "transform 0.68s cubic-bezier(0.22, 1, 0.36, 1) 100ms, z-index 0s linear 310ms"
                : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
              zIndex: unsealed ? 1 : 4,
              pointerEvents: "none",
            }}
          >
            <svg viewBox="0 0 340 146" width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block" }}>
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
          </div>

          {/* Warm cotton Valentine card rising smoothly from inside the V-pocket */}
          <div
            role={unsealed ? "button" : undefined}
            tabIndex={unsealed ? 0 : undefined}
            aria-label={unsealed ? "Scroll to read the love note" : undefined}
            onClick={unsealed ? onScrollToScrapbook : undefined}
            onKeyDown={
              unsealed
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onScrollToScrapbook();
                    }
                  }
                : undefined
            }
            className={unsealed ? "ln-env-card ln-focus-light" : "ln-env-card"}
            style={{
              position: "absolute",
              left: "5.5%",
              right: "5.5%",
              bottom: "22%",
              minHeight: 204,
              backgroundColor: "#faf4e8",
              backgroundImage: GRAIN,
              borderRadius: 3,
              border: "1px solid rgba(124, 34, 46, 0.1)",
              padding: "18px 20px 30px",
              boxShadow: unsealed
                ? "0 16px 32px rgba(68, 16, 24, 0.22), inset 0 0 0 4px rgba(250, 244, 232, 0.9), inset 0 0 0 5px rgba(124, 34, 46, 0.08)"
                : "0 8px 20px rgba(68, 16, 24, 0.14)",
              transform: unsealed ? "translateY(-96px)" : "translateY(14px)",
              opacity: unsealed ? 1 : 0.94,
              transition: unsealed
                ? "transform 0.72s cubic-bezier(0.22, 1, 0.36, 1) 210ms, opacity 0.4s ease 180ms, box-shadow 0.5s ease 210ms"
                : "transform 0.5s ease, opacity 0.3s ease",
              zIndex: 2,
              cursor: unsealed ? "pointer" : "default",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <Rosebud width={68} />
            <p
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 500,
                fontSize: 22.5,
                color: "#52191f",
                marginTop: 6,
                marginBottom: 0,
                lineHeight: 1.06,
                letterSpacing: "0.01em",
              }}
            >
              Roses are red,
              <br />
              Violets are blue…
            </p>
            <div aria-hidden="true" style={{ width: "62%", height: 1, background: "rgba(82, 25, 31, 0.35)", margin: "10px 0 11px" }} />
            <h1
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: "clamp(28px, 7.6vw, 35px)",
                lineHeight: 1.02,
                letterSpacing: "-0.01em",
                color: "#4a151b",
                margin: 0,
                textWrap: "balance",
              }}
            >
              {invite.question.map((seg, i) => (
                <span key={i} style={{ color: seg.emphasis ? COLORS.crimson : "#4a151b" }}>
                  {seg.text}
                </span>
              ))}
            </h1>
          </div>

          {/* Front suede velvet pocket with soft shading & inner fold depth */}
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
            {/* Delicate stitched pocket edge highlight */}
            <path
              d="M14 222 L154 114 Q170 102 186 114 L326 222"
              fill="none"
              stroke="rgba(255, 232, 236, 0.24)"
              strokeWidth="0.9"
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

          <RibbonBow size={32} style={{ position: "absolute", right: 26, top: "48%", zIndex: 4, pointerEvents: "none" }} />
          <FloralStamp width={64} style={{ position: "absolute", right: -16, top: 6, transform: "rotate(22deg)", zIndex: 5, pointerEvents: "none" }} />

          {/* Glossy burgundy Wax Seal right at the V-notch */}
          <button
            type="button"
            onClick={unsealed ? onScrollToScrapbook : onBreakSeal}
            aria-label={unsealed ? "Scroll to read the scrapbook" : "Tap the wax seal to open"}
            style={{
              position: "absolute",
              left: "50%",
              top: "51%",
              transform: "translate(-50%, -50%)",
              zIndex: 6,
              background: "none",
              border: "none",
              padding: 6,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
            }}
            className={unsealed ? "ln-seal-pop ln-focus-light" : "ln-seal-pulse ln-focus-light"}
          >
            <WaxSeal size={62} cracked={unsealed} />
          </button>
        </div>
      </div>

      <div style={{ marginTop: 34, textAlign: "center", minHeight: 46, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {!unsealed ? (
          <button
            key="tap-seal"
            type="button"
            onClick={onBreakSeal}
            className="ln-focus-light"
            style={{
              background: "none",
              borderTop: "none",
              borderRight: "none",
              borderLeft: "none",
              borderBottom: "1px solid rgba(94, 21, 29, 0.3)",
              cursor: "pointer",
              fontFamily: "var(--ln-print)",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: COLORS.oxblood,
              padding: "8px 16px",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            tap the wax seal to open
          </button>
        ) : (
          <button
            key="open-scrapbook"
            type="button"
            onClick={onScrollToScrapbook}
            className="ln-rise ln-tab-cue ln-focus-light"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: COLORS.oxblood,
              color: COLORS.cream,
              border: "none",
              borderRadius: 999,
              padding: "10px 22px",
              cursor: "pointer",
              fontFamily: "var(--ln-print)",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              boxShadow: "0 10px 24px rgba(67, 13, 19, 0.24)",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <span>open the scrapbook</span>
            <span aria-hidden="true" style={{ fontSize: 14, lineHeight: 1 }}>
              ↓
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
