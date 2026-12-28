"use client";

import Image from "next/image";
import { useId, type CSSProperties } from "react";
import { type EnumValue } from "@/lib/enums";
import { isOptimizable } from "@/lib/media";
import { COLORS } from "./palette";

export const DEFAULT_CAT_IMAGE = "/cat-nobg.png";

/** How the Cupid kitten reacts to the Recipient's answer so far. */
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
  [CatMood.Idle]: "vk-float 4s ease-in-out infinite",
  [CatMood.Hopeful]: "vk-lean 0.45s cubic-bezier(.2,.9,.3,1.3) both",
  [CatMood.Nervous]: "vk-shake 0.44s ease-in-out both",
  [CatMood.Sad]: "vk-droop 0.56s ease-out both",
  [CatMood.Joy]: "vk-hop 0.72s cubic-bezier(.2,.9,.3,1.2) both",
  [CatMood.Wave]: "vk-wave 2.6s ease-in-out infinite",
};

const doodle: CSSProperties = { position: "absolute", pointerEvents: "none", zIndex: 5 };

/**
 * Miniature feathered Cupid wings peeking gently from behind the cutout kitten's
 * shoulders. Soft layered ivory-and-blush plumes with delicate feather shading.
 */
export function CupidWingsOverlay({ mood = CatMood.Idle, style }: { mood?: CatMood; style?: CSSProperties }) {
  const uid = useId().replace(/:/g, "");
  const leftGrad = `vk-wing-l-${uid}`;
  const rightGrad = `vk-wing-r-${uid}`;
  const bobbing = mood === CatMood.Nervous || mood === CatMood.Joy;
  const lifted = mood === CatMood.Hopeful;

  return (
    <svg
      viewBox="0 0 320 150"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: "31%",
        left: "-9%",
        width: "118%",
        height: "auto",
        pointerEvents: "none",
        zIndex: 1,
        overflow: "visible",
        filter: "drop-shadow(0 5px 8px rgba(122, 34, 58, 0.14))",
        ...style,
      }}
    >
      <defs>
        <linearGradient id={leftGrad} x1="10%" y1="0%" x2="95%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#fff3f5" />
          <stop offset="100%" stopColor="#f4ced8" />
        </linearGradient>
        <linearGradient id={rightGrad} x1="90%" y1="0%" x2="5%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#fff3f5" />
          <stop offset="100%" stopColor="#f4ced8" />
        </linearGradient>
      </defs>

      {/* Left miniature feathered Cupid wing */}
      <g
        style={{
          transformOrigin: "118px 82px",
          transform: lifted ? "rotate(-8deg) translateY(-4px)" : undefined,
          animation: bobbing ? "vk-wing-bob 0.55s ease-in-out infinite" : "vk-wing-idle 3.6s ease-in-out infinite",
          transition: "transform 0.3s ease",
        }}
      >
        {/* Top long plume */}
        <path
          d="M118 76 C92 38, 44 16, 14 26 C8 38, 22 52, 46 58 C24 58, 12 69, 20 80 C28 89, 49 88, 66 84 C44 92, 35 104, 46 112 C62 121, 98 106, 118 90 Z"
          fill={`url(#${leftGrad})`}
          stroke="#e4bac5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Inner layered feather tips */}
        <path
          d="M108 78 C86 56, 56 44, 34 45 M106 84 C84 74, 58 72, 38 75 M108 89 C90 92, 70 96, 56 104"
          fill="none"
          stroke="#e8c3ce"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </g>

      {/* Right miniature feathered Cupid wing */}
      <g
        style={{
          transformOrigin: "202px 82px",
          transform: lifted ? "rotate(8deg) translateY(-4px)" : undefined,
          animation: bobbing ? "vk-wing-bob-r 0.55s ease-in-out infinite" : "vk-wing-idle-r 3.6s ease-in-out infinite",
          transition: "transform 0.3s ease",
        }}
      >
        <path
          d="M202 76 C228 38, 276 16, 306 26 C312 38, 298 52, 274 58 C296 58, 308 69, 300 80 C292 89, 271 88, 254 84 C276 92, 285 104, 274 112 C258 121, 222 106, 202 90 Z"
          fill={`url(#${rightGrad})`}
          stroke="#e4bac5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M212 78 C234 56, 264 44, 286 45 M214 84 C236 74, 262 72, 282 75 M212 89 C230 92, 250 96, 264 104"
          fill="none"
          stroke="#e8c3ce"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Plush red velvet heart-antennae headband with a delicate satin center bow,
 * perched naturally between the kitten's ears.
 */
export function HeartHeadbandOverlay({ style }: { style?: CSSProperties }) {
  const uid = useId().replace(/:/g, "");
  const velvetId = `vk-velvet-${uid}`;
  const bandId = `vk-band-${uid}`;

  return (
    <svg
      viewBox="0 0 220 120"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: "-15%",
        left: "22%",
        width: "56%",
        height: "auto",
        pointerEvents: "none",
        zIndex: 3,
        overflow: "visible",
        filter: "drop-shadow(0 5px 7px rgba(88, 14, 30, 0.22))",
        ...style,
      }}
    >
      <defs>
        <radialGradient id={velvetId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ef4a68" />
          <stop offset="56%" stopColor="#c92544" />
          <stop offset="100%" stopColor="#881129" />
        </radialGradient>
        <linearGradient id={bandId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8f132b" />
          <stop offset="50%" stopColor="#d42b4c" />
          <stop offset="100%" stopColor="#8f132b" />
        </linearGradient>
      </defs>

      {/* Springy crimson wire stems */}
      <path d="M84 85 C74 66, 62 56, 56 42" fill="none" stroke="#a61c38" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M136 85 C146 66, 158 56, 164 42" fill="none" stroke="#a61c38" strokeWidth="3.2" strokeLinecap="round" />

      {/* Left plush velvet bopper heart */}
      <g transform="translate(54 38) rotate(-14)">
        <path
          d="M0 15 C-11 7, -20 -4, -18 -13 C-16 -21, -7 -23, -1 -17 C0 -16, 0.6 -15, 1 -14 C1.6 -15, 2.2 -16, 3.2 -17 C9 -23, 18 -21, 19 -12 C20 -3, 11 7, 0 15 Z"
          fill={`url(#${velvetId})`}
        />
        <path d="M-11 -12 C-9 -16, -5 -17, -2 -14" fill="none" stroke="rgba(255, 224, 232, 0.55)" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Right plush velvet bopper heart */}
      <g transform="translate(166 38) rotate(14)">
        <path
          d="M0 15 C-11 7, -20 -4, -18 -13 C-16 -21, -7 -23, -1 -17 C0 -16, 0.6 -15, 1 -14 C1.6 -15, 2.2 -16, 3.2 -17 C9 -23, 18 -21, 19 -12 C20 -3, 11 7, 0 15 Z"
          fill={`url(#${velvetId})`}
        />
        <path d="M-11 -12 C-9 -16, -5 -17, -2 -14" fill="none" stroke="rgba(255, 224, 232, 0.55)" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Curved velvet headband resting between the kitten's ears */}
      <path
        d="M44 106 C58 76, 162 76, 176 106"
        fill="none"
        stroke={`url(#${bandId})`}
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d="M54 98 C76 79, 144 79, 166 98"
        fill="none"
        stroke="rgba(255, 212, 224, 0.35)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Tiny satin crimson center bow */}
      <g transform="translate(110 83)">
        <path d="M0 0 C-9 -8, -19 -6, -17 1 C-15 7, -6 5, 0 1 Z" fill="#e13455" />
        <path d="M0 0 C9 -8, 19 -6, 17 1 C15 7, 6 5, 0 1 Z" fill="#c92544" />
        <path d="M-2 2 L-8 13 M2 2 L8 13" stroke="#b01c39" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="0" cy="0.5" r="3.4" fill="#981630" />
      </g>
    </svg>
  );
}

/** Tiny hovering Cupid arrow with feathered fletching & heart arrowhead. */
export function CupidArrowOverlay({ style }: { style?: CSSProperties }) {
  return (
    <svg
      width="56"
      height="34"
      viewBox="0 0 64 38"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: "10%",
        right: "-8%",
        zIndex: 4,
        pointerEvents: "none",
        animation: "vk-arrow-hover 2.8s ease-in-out infinite",
        filter: "drop-shadow(0 3px 5px rgba(152, 22, 48, 0.2))",
        ...style,
      }}
    >
      {/* Feather fletching */}
      <path d="M7 22 L15 15 L19 19 L11 26 Z" fill="#f7b4c4" stroke={COLORS.accent} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M11 26 L19 19 L23 23 L15 30 Z" fill="#fde3e9" stroke={COLORS.accent} strokeWidth="1.2" strokeLinejoin="round" />
      {/* Gold-rose shaft */}
      <line x1="12" y1="24" x2="48" y2="12" stroke={COLORS.gold} strokeWidth="2.6" strokeLinecap="round" />
      {/* Miniature crimson heart arrowhead */}
      <path
        d="M58 8 C54 14, 49 18, 45 17 C44 13, 47 8, 51 8 C53 8, 54 9, 55 9 C56 8, 57 7, 58 8 Z"
        fill={COLORS.accent}
      />
      <path d="M47 11 L57 8.5 L51 16.5 Z" fill={COLORS.accent} />
    </svg>
  );
}

function RisingHeart({
  left,
  delay,
  size,
  color,
  loops,
}: {
  left: string;
  delay: number;
  size: number;
  color: string;
  loops: number | "infinite";
}) {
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
 * The real cutout kitten photo (`/cat-nobg.png`) dressed with miniature
 * feathered Cupid wings, a red velvet heart-antennae headband, and a tiny
 * hovering Cupid arrow (or the Creator's own uploaded photo when `src` is set).
 */
export function ReactiveCupidCat({
  src,
  mood,
  beat = 0,
  width = "min(270px, 66vw)",
  showArrow = true,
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
    <div style={{ position: "relative", width, marginBottom: isDefault ? -12 : 8, zIndex: 2 }}>
      {/* Soft warm rose aura glow behind the kitten on hopeful / joyful moods */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "8% 4% 12%",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(232, 100, 133, 0.34) 0%, rgba(252, 226, 231, 0) 70%)",
          opacity: isGlowing ? 1 : 0,
          transform: isGlowing ? "scale(1.08)" : "scale(0.86)",
          transition: "opacity 0.35s ease, transform 0.35s ease",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {mood === CatMood.Idle && (
        <>
          <span
            aria-hidden="true"
            style={{ ...doodle, top: "6%", left: "-4%", fontSize: 18, color: COLORS.accent, animation: "vk-twinkle 2.5s ease-in-out infinite" }}
          >
            ♡
          </span>
          <span
            aria-hidden="true"
            style={{ ...doodle, bottom: "26%", right: "-4%", fontSize: 15, color: COLORS.gold, animation: "vk-twinkle 2.5s ease-in-out 0.9s infinite" }}
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            style={{ ...doodle, bottom: "20%", left: "2%", fontSize: 14, color: COLORS.rose, animation: "vk-twinkle 2.5s ease-in-out 1.6s infinite" }}
          >
            ♥
          </span>
        </>
      )}

      {isGlowing && (
        <>
          <RisingHeart left="16%" delay={0} size={22} color={COLORS.accent} loops={mood === CatMood.Joy ? 2 : "infinite"} />
          <RisingHeart left="72%" delay={0.45} size={18} color={COLORS.rose} loops={mood === CatMood.Joy ? 2 : "infinite"} />
          <RisingHeart left="45%" delay={0.9} size={25} color={COLORS.accent} loops={mood === CatMood.Joy ? 2 : "infinite"} />
        </>
      )}

      {(mood === CatMood.Nervous || mood === CatMood.Sad) && (
        <svg
          key={`drop-${beat}`}
          aria-hidden="true"
          width="18"
          height="26"
          viewBox="0 0 18 26"
          style={{ ...doodle, top: "14%", right: "12%", animation: "vk-pop 0.35s cubic-bezier(.2,.9,.3,1.6) both" }}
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

      {mood === CatMood.Sad && (
        <span
          aria-hidden="true"
          style={{
            ...doodle,
            top: "-2%",
            left: "-10%",
            padding: "5px 12px",
            background: COLORS.postcard,
            border: `2px solid ${COLORS.line}`,
            borderRadius: 18,
            fontFamily: "var(--vk-hand)",
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.ink,
            whiteSpace: "nowrap",
            boxShadow: "2px 3px 0 rgba(154, 39, 65, 0.14)",
            transform: "rotate(-6deg)",
            animation: "vk-pop 0.4s cubic-bezier(.2,.9,.3,1.6) both",
          }}
        >
          be my valentine? 🥺
        </span>
      )}

      <div
        key={mood === CatMood.Nervous ? `nervous-${beat}` : mood}
        style={{ position: "relative", animation: BODY_ANIMATION[mood], transformOrigin: "50% 100%" }}
      >
        {isDefault && <CupidWingsOverlay mood={mood} />}
        {isDefault && <HeartHeadbandOverlay />}
        {isDefault && showArrow && mood !== CatMood.Sad && <CupidArrowOverlay />}

        <div style={{ position: "relative", zIndex: 2 }}>
          <Image
            src={imgSrc}
            unoptimized={!isOptimizable(imgSrc)}
            alt={isDefault ? "a cupid kitten with feathered wings, a red velvet heart headband, and a bouquet" : ""}
            width={300}
            height={300}
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              borderRadius: isDefault ? undefined : 14,
              border: isDefault ? undefined : `3px solid ${COLORS.card}`,
              boxShadow: isDefault ? undefined : "0 8px 22px rgba(90, 24, 42, 0.14)",
              filter: mood === CatMood.Sad ? "contrast(1.03) saturate(0.84)" : "contrast(1.04)",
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
                  width: "12%",
                  height: "6.5%",
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(235, 82, 118, 0.62) 0%, rgba(235, 82, 118, 0) 74%)",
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
                  width: "12%",
                  height: "6.5%",
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(235, 82, 118, 0.62) 0%, rgba(235, 82, 118, 0) 74%)",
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

/** Tiny crimson heart-paw print left right where the runaway "no" button just sat. */
export function HeartPawPrint({ left, top, rotate }: { left: number; top: number; rotate: number }) {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="26"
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
      <g fill={COLORS.accent} opacity="0.56">
        {/* Heart-shaped main paw pad */}
        <path d="M14 23.2 C10.8 20.8, 7.6 18.4, 7.8 15.6 C7.9 13.5, 9.8 12.6, 11.6 13.5 C12.7 14, 13.5 14.9, 14 15.8 C14.5 14.9, 15.3 14, 16.4 13.5 C18.2 12.6, 20.1 13.5, 20.2 15.6 C20.4 18.4, 17.2 20.8, 14 23.2 Z" />
        {/* Four tiny rosy toe beans */}
        <ellipse cx="6.4" cy="11.4" rx="2.1" ry="2.6" transform="rotate(-18 6.4 11.4)" />
        <ellipse cx="11.1" cy="7.4" rx="2.1" ry="2.7" transform="rotate(-6 11.1 7.4)" />
        <ellipse cx="16.9" cy="7.4" rx="2.1" ry="2.7" transform="rotate(6 16.9 7.4)" />
        <ellipse cx="21.6" cy="11.4" rx="2.1" ry="2.6" transform="rotate(18 21.6 11.4)" />
      </g>
    </svg>
  );
}
