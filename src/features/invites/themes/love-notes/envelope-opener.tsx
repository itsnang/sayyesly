"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { FloralStamp, RibbonBow, Rosebud, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

type EnvelopeOpenerProps = {
  invite: PublicInvite;
  onBreakSeal: () => void;
  onEnterZine: () => void;
};

/**
 * Ref #1 faithful opener: tilted blush-velvet envelope on a clean blush surface,
 * tall diamond top flap behind, cream card rising cleanly inside the V-pocket,
 * glossy red wax seal right at the V-notch, tiny ribbon bow, floral postage stamp,
 * and "Secret Admirer Society" printed below the seal.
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
        backgroundColor: COLORS.blushTable,
        backgroundImage: GRAIN,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "44px 20px 72px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "min(340px, 88vw)",
          paddingTop: unsealed ? 132 : 42,
          transition: "padding-top 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "340 / 230",
            transform: unsealed ? "rotate(-6deg)" : "rotate(-8.5deg)",
            transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Soft table shadow matching Ref #1 */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "18px 8px -16px 14px",
              borderRadius: 10,
              background: "rgba(92, 34, 42, 0.2)",
              filter: "blur(18px)",
            }}
          />

          {/* Envelope back & tall diamond top flap (flips up behind card like Ref #1) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 6,
              backgroundImage: `${GRAIN}, linear-gradient(150deg, ${COLORS.velvet} 0%, ${COLORS.velvetDeep} 100%)`,
            }}
          />

          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: "62%",
              transformOrigin: "top center",
              transform: unsealed ? "rotateX(176deg)" : "rotateX(0deg)",
              transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
              zIndex: unsealed ? 1 : 4,
              pointerEvents: "none",
            }}
          >
            <svg viewBox="0 0 340 146" width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block" }}>
              <defs>
                <linearGradient id="ln-velvet-flap" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={COLORS.velvetLight} />
                  <stop offset="55%" stopColor={COLORS.velvet} />
                  <stop offset="100%" stopColor={COLORS.velvetMid} />
                </linearGradient>
              </defs>
              <path
                d="M2 3 Q2 0 6 0 L334 0 Q338 0 338 3 L180 138 Q170 146 160 138 Z"
                fill="url(#ln-velvet-flap)"
                stroke="rgba(130, 38, 48, 0.14)"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Cream Valentine card sitting squarely inside the envelope like Ref #1 */}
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
              left: "5%",
              right: "5%",
              bottom: "22%",
              minHeight: 196,
              backgroundColor: "#f7f1e3",
              backgroundImage: GRAIN,
              borderRadius: 2,
              padding: "18px 20px 30px",
              boxShadow: "0 8px 22px rgba(68, 16, 24, 0.16)",
              transform: unsealed ? "translateY(-88px)" : "translateY(14px)",
              opacity: unsealed ? 1 : 0.92,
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
            <Rosebud width={42} />
            <p
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 500,
                fontSize: 23,
                color: "#4e181d",
                marginTop: 6,
                lineHeight: 1.06,
                letterSpacing: "0.01em",
              }}
            >
              Roses are red,
              <br />
              Violets are blue…
            </p>
            <div aria-hidden="true" style={{ width: "66%", height: 1, background: "rgba(78, 24, 29, 0.55)", margin: "10px 0 11px" }} />
            <h1
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: "clamp(28px, 7.6vw, 35px)",
                lineHeight: 1.02,
                letterSpacing: "-0.01em",
                color: "#4e181d",
                margin: 0,
                textWrap: "balance",
              }}
            >
              {invite.question.map((seg, i) => (
                <span key={i} style={{ color: seg.emphasis ? COLORS.crimson : "#4e181d" }}>
                  {seg.text}
                </span>
              ))}
            </h1>
          </div>

          {/* Front velvet pocket with V-notch */}
          <svg
            viewBox="0 0 340 230"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", display: "block" }}
          >
            <defs>
              <linearGradient id="ln-v-side" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
              <linearGradient id="ln-v-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={COLORS.velvetLight} />
                <stop offset="35%" stopColor={COLORS.velvet} />
                <stop offset="100%" stopColor={COLORS.velvetMid} />
              </linearGradient>
            </defs>
            <path d="M0 10 L146 124 L0 226 Z" fill="url(#ln-v-side)" />
            <path d="M340 10 L194 124 L340 226 Z" fill="url(#ln-v-side)" />
            <path
              d="M0 226 Q0 230 6 230 L334 230 Q340 230 340 226 L190 108 Q170 94 150 108 Z"
              fill="url(#ln-v-bottom)"
              stroke="rgba(130, 38, 48, 0.14)"
              strokeWidth="1"
            />
          </svg>

          {/* Staggered "Secret / Admirer / Society" below wax seal (Ref #1 exact look) */}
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
              color: "#98111d",
            }}
          >
            <span style={{ display: "block", transform: "translateX(-14px)" }}>Secret</span>
            <span style={{ display: "block" }}>Admirer</span>
            <span style={{ display: "block", transform: "translateX(14px)" }}>Society</span>
          </div>

          <RibbonBow size={32} style={{ position: "absolute", right: 26, top: "48%", zIndex: 4, pointerEvents: "none" }} />
          <FloralStamp width={56} style={{ position: "absolute", right: -14, top: 8, transform: "rotate(24deg)", zIndex: 5, pointerEvents: "none" }} />

          {/* Glossy burgundy Wax Seal sitting right at the V-notch */}
          <button
            type="button"
            onClick={unsealed ? onEnterZine : handleOpen}
            aria-label={unsealed ? "Open love notes" : "Tap the wax seal to open"}
            style={{
              position: "absolute",
              left: "50%",
              top: "51%",
              transform: unsealed ? "translate(-50%, -50%) scale(0.92)" : "translate(-50%, -50%)",
              zIndex: 6,
              background: "none",
              border: "none",
              padding: 6,
              cursor: "pointer",
              transition: "transform 0.4s ease",
            }}
            className={unsealed ? undefined : "ln-seal-pulse"}
          >
            <WaxSeal size={62} cracked={unsealed} />
          </button>
        </div>
      </div>

      <div style={{ marginTop: 34, textAlign: "center", minHeight: 50 }}>
        {!unsealed ? (
          <button
            type="button"
            onClick={handleOpen}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: "var(--ln-marker)",
              fontSize: 16,
              letterSpacing: "0.05em",
              color: COLORS.oxblood,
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
              background: COLORS.oxblood,
              color: COLORS.cream,
              border: "none",
              borderRadius: 999,
              padding: "11px 26px",
              fontFamily: "var(--ln-print)",
              fontSize: 13.5,
              fontWeight: 600,
              letterSpacing: "0.04em",
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(67, 13, 19, 0.25)",
            }}
          >
            open love notes →
          </button>
        )}
      </div>
    </div>
  );
}
