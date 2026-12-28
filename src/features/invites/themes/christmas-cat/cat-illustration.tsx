"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { type EnumValue } from "@/lib/enums";
import { isOptimizable } from "@/lib/media";
import { COLORS } from "./palette";

export const DEFAULT_CAT_IMAGE = "/cat-nobg.png";

/** How the Christmas kitten feels about the Recipient's answer so far. */
export const CatMood = {
  Idle: "idle",
  Hopeful: "hopeful",
  Nervous: "nervous",
  Sad: "sad",
  Joy: "joy",
  Wave: "wave",
} as const;
export type CatMood = EnumValue<typeof CatMood>;

const SAD_AFTER_DODGES = 3;

export function moodFor({ dodges, reachingYes, saidYes }: { dodges: number; reachingYes: boolean; saidYes: boolean }): CatMood {
  if (saidYes) return CatMood.Joy;
  if (reachingYes) return CatMood.Hopeful;
  if (dodges >= SAD_AFTER_DODGES) return CatMood.Sad;
  if (dodges > 0) return CatMood.Nervous;
  return CatMood.Idle;
}

const BODY_ANIMATION: Record<CatMood, string> = {
  [CatMood.Idle]: "xcat-float 4s ease-in-out infinite",
  [CatMood.Hopeful]: "xcat-lean 0.48s cubic-bezier(.2,.9,.3,1.3) both",
  [CatMood.Nervous]: "xcat-shake 0.44s ease-in-out both",
  [CatMood.Sad]: "xcat-droop 0.58s ease-out both",
  [CatMood.Joy]: "xcat-hop 0.72s cubic-bezier(.2,.9,.3,1.2) both",
  [CatMood.Wave]: "xcat-wave 2.6s ease-in-out infinite",
};

const doodle: CSSProperties = { position: "absolute", pointerEvents: "none", zIndex: 4 };

/**
 * Plush soft-shaded Santa hat perched right on the real kitten photo's head.
 * Uses smooth velvet gradients and a soft cast shadow (no heavy cartoon strokes)
 * so it sits naturally like a charming holiday photo collage.
 */
export function SantaHatOverlay({ style }: { style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 220 140"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: "-10%",
        left: "21%",
        width: "62%",
        height: "auto",
        pointerEvents: "none",
        zIndex: 3,
        filter: "drop-shadow(0 6px 8px rgba(42, 18, 14, 0.22))",
        ...style,
      }}
    >
      <defs>
        <linearGradient id="xcat-velvet" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#df453f" />
          <stop offset="55%" stopColor="#be2925" />
          <stop offset="100%" stopColor="#8d1916" />
        </linearGradient>
        <linearGradient id="xcat-fluff" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f7f1e7" />
          <stop offset="100%" stopColor="#e5dacb" />
        </linearGradient>
        <radialGradient id="xcat-pom" cx="38%" cy="34%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f5eee4" />
          <stop offset="100%" stopColor="#ded2c2" />
        </radialGradient>
      </defs>

      {/* Soft velvet cone drooping playfully over the right ear */}
      <path
        d="M28 95 C 34 32, 92 6, 148 22 C 174 30, 192 52, 196 76 C 174 70, 158 55, 138 56 C 118 57, 132 76, 152 94 Z"
        fill="url(#xcat-velvet)"
      />
      {/* Subtle folded fabric shadow near the tip */}
      <path
        d="M126 52 C 148 48, 168 58, 186 72 C 170 68, 156 58, 138 58 Z"
        fill="rgba(70, 10, 8, 0.28)"
      />

      {/* Fluffy scalloped white fur cuff */}
      <path
        d="M22 92 C 20 80, 32 74, 44 77 C 54 71, 70 71, 82 75 C 94 70, 112 71, 124 76 C 138 73, 154 76, 158 88 C 161 98, 152 108, 138 106 C 122 109, 102 108, 86 106 C 68 109, 48 109, 34 105 C 23 104, 20 98, 22 92 Z"
        fill="url(#xcat-fluff)"
      />

      {/* Fluffy pom-pom resting by the right ear */}
      <circle cx="195" cy="80" r="17" fill="url(#xcat-pom)" />
      <circle cx="187" cy="74" r="9" fill="#ffffff" opacity="0.55" />
    </svg>
  );
}

function RisingHeart({ left, delay, size, color, loops }: { left: string; delay: number; size: number; color: string; loops: number | "infinite" }) {
  return (
    <span
      aria-hidden="true"
      style={{
        ...doodle,
        left,
        bottom: "45%",
        fontSize: size,
        color,
        opacity: 0,
        animation: `xcat-heart-rise 2.2s ease-out ${delay}s ${loops}`,
      }}
    >
      ♥
    </span>
  );
}

/**
 * The real cutout kitten photo (`/cat-nobg.png`) dressed in a soft Santa hat
 * (or the Creator's own uploaded photo when `src` is provided), with reactive
 * moods and hand-drawn doodles.
 */
export function ReactiveChristmasCat({
  src,
  mood,
  beat = 0,
  width = "min(270px, 66vw)",
}: {
  src: string | null;
  mood: CatMood;
  beat?: number;
  width?: string;
}) {
  const isDefault = !src;
  const imgSrc = src ?? DEFAULT_CAT_IMAGE;

  return (
    <div style={{ position: "relative", width, marginBottom: isDefault ? -14 : 6, zIndex: 2 }}>
      {mood === CatMood.Idle && (
        <>
          <span aria-hidden="true" style={{ ...doodle, top: "10%", left: "-2%", fontSize: 20, color: COLORS.accent, animation: "xcat-twinkle 2.4s ease-in-out infinite" }}>
            ✦
          </span>
          <span aria-hidden="true" style={{ ...doodle, top: "30%", right: "-4%", fontSize: 15, color: COLORS.gold, animation: "xcat-twinkle 2.4s ease-in-out 0.8s infinite" }}>
            ✦
          </span>
          <span aria-hidden="true" style={{ ...doodle, bottom: "22%", left: "4%", fontSize: 13, color: COLORS.accent2, animation: "xcat-twinkle 2.4s ease-in-out 1.6s infinite" }}>
            ♡
          </span>
        </>
      )}

      {(mood === CatMood.Hopeful || mood === CatMood.Joy) && (
        <>
          <RisingHeart left="18%" delay={0} size={22} color={COLORS.accent} loops={mood === CatMood.Joy ? 2 : "infinite"} />
          <RisingHeart left="70%" delay={0.5} size={18} color={COLORS.accent2} loops={mood === CatMood.Joy ? 2 : "infinite"} />
          <RisingHeart left="44%" delay={1} size={25} color={COLORS.accent} loops={mood === CatMood.Joy ? 2 : "infinite"} />
        </>
      )}

      {(mood === CatMood.Nervous || mood === CatMood.Sad) && (
        <svg
          key={`drop-${beat}`}
          aria-hidden="true"
          width="18"
          height="26"
          viewBox="0 0 18 26"
          style={{ ...doodle, top: "14%", right: "14%", animation: "xcat-pop 0.35s cubic-bezier(.2,.9,.3,1.6) both" }}
        >
          <path d="M9 2C6 9 3 13 3 17a6 6 0 0 0 12 0c0-4-3-8-6-15z" fill="#bfe3ff" stroke={COLORS.ink} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      )}

      {mood === CatMood.Sad && (
        <span
          aria-hidden="true"
          style={{
            ...doodle,
            top: "4%",
            left: "-8%",
            padding: "5px 12px",
            background: COLORS.card,
            border: `2px solid ${COLORS.line}`,
            borderRadius: 18,
            fontFamily: "var(--hand)",
            fontSize: 18,
            color: COLORS.ink,
            whiteSpace: "nowrap",
            transform: "rotate(-6deg)",
            animation: "xcat-pop 0.4s cubic-bezier(.2,.9,.3,1.6) both",
          }}
        >
          pretty please?
        </span>
      )}

      <div key={mood === CatMood.Nervous ? `nervous-${beat}` : mood} style={{ position: "relative", animation: BODY_ANIMATION[mood], transformOrigin: "50% 100%" }}>
        {isDefault && <SantaHatOverlay />}
        <Image
          src={imgSrc}
          unoptimized={!isOptimizable(imgSrc)}
          alt={isDefault ? "a kitten wearing a Santa hat and holding a bouquet" : ""}
          width={300}
          height={300}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            borderRadius: isDefault ? undefined : 14,
            filter: mood === CatMood.Sad ? "contrast(1.04) saturate(0.82)" : "contrast(1.04)",
            transition: "filter 0.4s",
          }}
          priority
        />
      </div>
    </div>
  );
}

/** Small crimson paw print left where the runaway "no" button just jumped from. */
export function PawPrint({ left, top, rotate }: { left: number; top: number; rotate: number }) {
  return (
    <svg
      aria-hidden="true"
      width="25"
      height="25"
      viewBox="0 0 26 26"
      style={{
        position: "fixed",
        left,
        top,
        zIndex: 19,
        pointerEvents: "none",
        rotate: `${rotate}deg`,
        animation: "xcat-paw-fade 1.6s ease-out forwards",
      }}
    >
      <g fill={COLORS.accent} opacity="0.52">
        <ellipse cx="13" cy="17" rx="6" ry="5" />
        <circle cx="6" cy="10" r="2.4" />
        <circle cx="10.5" cy="6" r="2.4" />
        <circle cx="15.5" cy="6" r="2.4" />
        <circle cx="20" cy="10" r="2.4" />
      </g>
    </svg>
  );
}
