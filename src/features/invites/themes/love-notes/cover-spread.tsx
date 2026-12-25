"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { Rosebud, SketchHeart } from "./ornaments";
import { COLORS } from "./palette";

/**
 * Page 01 — Editorial "OUR LOVE" Glossy Crimson Magazine Cover (inspired by Ref #4 & #5).
 * Opens the physical Love Notes booklet with a bold Vogue/couple's magazine masthead,
 * framed hero cover photo, and a tactile corner invite to flip inside.
 */
export function CoverSpread({ invite, onTurnNext }: { invite: PublicInvite; onTurnNext: () => void }) {
  const heroPhoto = invite.imageUrl || invite.plan.photos[0]?.url || invite.plan.stops[0]?.photos[0]?.url || null;

  return (
    <article
      style={{
        position: "relative",
        backgroundColor: "#8c1120",
        backgroundImage: `${GRAIN}, linear-gradient(155deg, #9d1626 0%, #7a0e1b 55%, #550912 100%)`,
        color: COLORS.creamText,
        borderRadius: "2px 6px 6px 2px",
        padding: "20px 22px 24px 26px",
        minHeight: 540,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Subtle book-binding left crease highlight */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 14,
          background: "linear-gradient(90deg, rgba(20,2,5,0.45) 0%, rgba(255,255,255,0.12) 48%, rgba(20,2,5,0.22) 72%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top magazine issue bar */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "var(--ln-mono)",
            fontSize: 10,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(250, 244, 236, 0.78)",
          }}
        >
          <span>VOL. I · ISSUE 02.14</span>
          <span>SPECIAL EDITION</span>
        </div>

        {/* Bold editorial masthead */}
        <h2
          style={{
            margin: "6px 0 0",
            textAlign: "center",
            fontFamily: "var(--ln-serif)",
            fontWeight: 700,
            fontSize: "clamp(46px, 13.5vw, 60px)",
            lineHeight: 0.94,
            letterSpacing: "0.06em",
            color: COLORS.creamText,
            textTransform: "uppercase",
          }}
        >
          OUR LOVE
        </h2>

        <div
          style={{
            marginTop: 8,
            paddingTop: 6,
            paddingBottom: 6,
            borderTop: "1px solid rgba(250, 244, 236, 0.32)",
            borderBottom: "1px solid rgba(250, 244, 236, 0.32)",
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            textAlign: "center",
            fontFamily: "var(--ln-mono)",
            fontSize: 9.5,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: COLORS.blushText,
          }}
        >
          <span>01 · NOTES</span>
          <span>02 · OUR SONG</span>
          <span>03 · SAVE DATE</span>
        </div>
      </div>

      {/* Editorial hero photo with cream heart cutout / rose emblem */}
      <div style={{ position: "relative", margin: "18px 0 14px" }}>
        <div
          style={{
            position: "relative",
            borderRadius: 2,
            overflow: "hidden",
            background: "#2e080e",
            border: "6px solid #f8f3eb",
            boxShadow: "0 14px 32px rgba(20, 2, 5, 0.48)",
            aspectRatio: "4 / 3.4",
            transform: "rotate(-0.8deg)",
          }}
        >
          {heroPhoto ? (
            <img
              src={heroPhoto}
              alt="Magazine cover"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "contrast(1.04) saturate(0.92)",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "radial-gradient(circle at 50% 45%, #f8f3eb 0%, #ead8d2 100%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                padding: 20,
              }}
            >
              <SketchHeart size={64} color={COLORS.burgundyBright} />
              <Rosebud width={60} />
            </div>
          )}

          {/* Subtle vintage bottom vignette with handwritten question */}
          <div
            style={{
              position: "absolute",
              inset: "auto 0 0 0",
              background: "linear-gradient(180deg, transparent 0%, rgba(45, 6, 12, 0.78) 100%)",
              padding: "28px 14px 12px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: "var(--ln-script)",
                fontSize: 24,
                lineHeight: 1.12,
                color: COLORS.creamText,
                textShadow: "0 2px 8px rgba(0,0,0,0.45)",
              }}
            >
              {invite.question.map((s) => s.text).join("")}
            </p>
          </div>
        </div>

        {/* Floating cream heart sticker badge */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -6,
            top: -12,
            transform: "rotate(12deg)",
            background: COLORS.cream,
            color: COLORS.burgundyBright,
            borderRadius: "50%",
            width: 56,
            height: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 6px 14px rgba(24, 3, 7, 0.35)",
            border: "1.5px dashed rgba(125, 20, 33, 0.35)",
            fontFamily: "var(--ln-mono)",
            fontSize: 9,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "0.06em",
            textAlign: "center",
          }}
        >
          <span>FOR</span>
          <span>YOU ♥</span>
        </div>
      </div>

      {/* Bottom magazine colophon + tactile turn cue */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          paddingTop: 6,
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--ln-script)",
              fontSize: 22,
              lineHeight: 1.1,
              color: "#f5d7b8",
            }}
          >
            Love Book
          </p>
          <p
            style={{
              margin: "2px 0 0",
              fontFamily: "var(--ln-mono)",
              fontSize: 10,
              letterSpacing: "0.1em",
              color: "rgba(250, 244, 236, 0.68)",
            }}
          >
            a little issue made just for us
          </p>
        </div>

        <button
          type="button"
          onClick={onTurnNext}
          style={{
            background: "none",
            border: "none",
            borderBottom: "1px solid rgba(250, 244, 236, 0.65)",
            padding: "4px 2px",
            color: COLORS.creamText,
            fontFamily: "var(--ln-serif)",
            fontStyle: "italic",
            fontSize: 17,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          flip open →
        </button>
      </div>
    </article>
  );
}
