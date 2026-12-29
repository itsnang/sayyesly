"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { type EnumValue } from "@/lib/enums";
import { isOptimizable } from "@/lib/media";
import { COLORS } from "./palette";

export const DEFAULT_CAT_IMAGE = "/cat-nobg.png";

/** How the kitten reacts to the Recipient's answer so far. */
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
  [CatMood.Idle]: "vk-float 4.2s ease-in-out infinite",
  [CatMood.Hopeful]: "vk-lean 0.45s cubic-bezier(.2,.9,.3,1.3) both",
  [CatMood.Nervous]: "vk-shake 0.44s ease-in-out both",
  [CatMood.Sad]: "vk-droop 0.56s ease-out both",
  [CatMood.Joy]: "vk-hop 0.72s cubic-bezier(.2,.9,.3,1.2) both",
  [CatMood.Wave]: "vk-wave 2.6s ease-in-out infinite",
};

const doodle: CSSProperties = { position: "absolute", pointerEvents: "none", zIndex: 5 };

function RisingHeart({ left, delay, size, color, loops }: { left: string; delay: number; size: number; color: string; loops: number | "infinite" }) {
  return (
    <span
      aria-hidden="true"
      style={{
        ...doodle,
        left,
        bottom: "48%",
        fontSize: size,
        color,
        opacity: 0,
        animation: `vk-heart-rise 2.2s ease-out ${delay}s ${loops}`,
      }}
    >
      ♥
    </span>
  );
}

/**
 * The real cutout kitten photo (`/cat-nobg.png`) holding its bouquet — clean,
 * uncostumed, with subtle mood reactions (soft blush on hopeful/joy, tiny ink
 * drop when dodging, joyful hop on Yes), or the Creator's own uploaded photo.
 */
export function ReactiveCupidCat({
  src,
  mood,
  beat = 0,
  width = "min(256px, 64vw)",
}: {
  src: string | null;
  mood: CatMood;
  beat?: number;
  width?: string;
  showArrow?: boolean;
}) {
  const isDefault = !src;
  const imgSrc = src ?? DEFAULT_CAT_IMAGE;
  const isGlowing = mood === CatMood.Hopeful || mood === CatMood.Joy;

  return (
    <div style={{ position: "relative", width, marginBottom: isDefault ? -10 : 8, zIndex: 2 }}>
      {/* Soft warm rose glow behind the kitten on hopeful / joyful moods */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "10% 6% 12%",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(232, 100, 133, 0.24) 0%, rgba(252, 226, 231, 0) 72%)",
          opacity: isGlowing ? 1 : 0,
          transform: isGlowing ? "scale(1.06)" : "scale(0.88)",
          transition: "opacity 0.35s ease, transform 0.35s ease",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {isGlowing && (
        <>
          <RisingHeart left="18%" delay={0} size={18} color={COLORS.accent} loops={mood === CatMood.Joy ? 2 : "infinite"} />
          <RisingHeart left="72%" delay={0.5} size={16} color={COLORS.rose} loops={mood === CatMood.Joy ? 2 : "infinite"} />
        </>
      )}

      {(mood === CatMood.Nervous || mood === CatMood.Sad) && (
        <svg
          key={`drop-${beat}`}
          aria-hidden="true"
          width="16"
          height="22"
          viewBox="0 0 18 26"
          style={{ ...doodle, top: "14%", right: "14%", animation: "vk-pop 0.35s cubic-bezier(.2,.9,.3,1.6) both" }}
        >
          <path
            d="M9 2 C6 9, 3 13, 3 17 a6 6 0 0 0 12 0 c0-4-3-8-6-15 z"
            fill="#d4edff"
            stroke={COLORS.ink}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div
        key={mood === CatMood.Nervous ? `nervous-${beat}` : mood}
        style={{ position: "relative", animation: BODY_ANIMATION[mood], transformOrigin: "50% 100%" }}
      >
        <div style={{ position: "relative", zIndex: 2 }}>
          <Image
            src={imgSrc}
            unoptimized={!isOptimizable(imgSrc)}
            alt={isDefault ? "a kitten holding a small bouquet of pink flowers" : ""}
            width={300}
            height={300}
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              borderRadius: isDefault ? undefined : 14,
              border: isDefault ? undefined : `3px solid ${COLORS.card}`,
              boxShadow: isDefault ? undefined : "0 8px 22px rgba(90, 24, 42, 0.14)",
              filter: mood === CatMood.Sad ? "contrast(1.02) saturate(0.86)" : "contrast(1.03)",
              transition: "filter 0.4s",
            }}
            priority
          />

          {/* Soft rosy blush cheeks on hopeful / joyful moods */}
          {isDefault && (
            <>
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "35%",
                  left: "29%",
                  width: "11%",
                  height: "6%",
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(235, 82, 118, 0.52) 0%, rgba(235, 82, 118, 0) 74%)",
                  opacity: isGlowing ? 1 : 0,
                  transition: "opacity 0.3s ease",
                  pointerEvents: "none",
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "35%",
                  right: "27%",
                  width: "11%",
                  height: "6%",
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(235, 82, 118, 0.52) 0%, rgba(235, 82, 118, 0) 74%)",
                  opacity: isGlowing ? 1 : 0,
                  transition: "opacity 0.3s ease",
                  pointerEvents: "none",
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Subtle crimson paw print left where the runaway "no" button just sat. */
export function HeartPawPrint({ left, top, rotate }: { left: number; top: number; rotate: number }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 28 28"
      style={{
        position: "fixed",
        left,
        top,
        zIndex: 19,
        pointerEvents: "none",
        rotate: `${rotate}deg`,
        animation: "vk-paw-fade 1.65s ease-out forwards",
      }}
    >
      <g fill={COLORS.accent} opacity="0.44">
        <path d="M14 23.2 C10.8 20.8, 7.6 18.4, 7.8 15.6 C7.9 13.5, 9.8 12.6, 11.6 13.5 C12.7 14, 13.5 14.9, 14 15.8 C14.5 14.9, 15.3 14, 16.4 13.5 C18.2 12.6, 20.1 13.5, 20.2 15.6 C20.4 18.4, 17.2 20.8, 14 23.2 Z" />
        <ellipse cx="6.4" cy="11.4" rx="2.1" ry="2.6" transform="rotate(-18 6.4 11.4)" />
        <ellipse cx="11.1" cy="7.4" rx="2.1" ry="2.7" transform="rotate(-6 11.1 7.4)" />
        <ellipse cx="16.9" cy="7.4" rx="2.1" ry="2.7" transform="rotate(6 16.9 7.4)" />
        <ellipse cx="21.6" cy="11.4" rx="2.1" ry="2.6" transform="rotate(18 21.6 11.4)" />
      </g>
    </svg>
  );
}
