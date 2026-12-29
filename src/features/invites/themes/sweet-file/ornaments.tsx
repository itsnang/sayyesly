"use client";

import Image from "next/image";
import { useId, type CSSProperties } from "react";
import { COLORS, FONT } from "./palette";

/**
 * Four distinct organic charcoal/brush-pen oval paths with slight overshoot,
 * tiny imperfect gaps, and hand-drawn tilt — never a uniform geometric ellipse.
 */
const OVAL_PATHS: readonly { main: string; echo: string; tilt: number }[] = [
  {
    main: "M 13 11 C 27 3, 66 2, 84 13 C 98 22, 95 45, 77 52 C 56 60, 21 57, 9 43 C 1 32, 4 17, 19 10",
    echo: "M 18 14 C 36 6, 70 7, 83 18 C 92 27, 88 44, 71 50",
    tilt: -4,
  },
  {
    main: "M 20 8 C 43 3, 76 6, 89 19 C 98 30, 91 49, 71 54 C 48 59, 16 54, 7 39 C 1 28, 8 13, 25 9",
    echo: "M 11 36 C 17 50, 49 56, 74 50 C 89 45, 94 31, 86 20",
    tilt: 3,
  },
  {
    main: "M 15 13 C 33 4, 69 5, 86 16 C 97 24, 96 42, 81 51 C 61 61, 24 56, 10 44 C 2 35, 5 20, 17 12",
    echo: "M 24 9 C 47 5, 77 9, 88 21",
    tilt: -2.5,
  },
  {
    main: "M 22 9 C 45 2, 78 8, 90 21 C 98 32, 89 50, 68 55 C 43 60, 14 52, 7 37 C 2 25, 10 13, 26 8",
    echo: "M 12 20 C 5 31, 14 48, 39 54 C 61 58, 84 50, 91 35",
    tilt: 4,
  },
];

/**
 * Imperfect hand-drawn charcoal ink oval for circling offered/selected dates
 * on the warm cream calendar spread (matching the Lolakura calendar reference).
 */
export function HandDrawnOval({
  variant = 0,
  selected = false,
  animate = false,
  style,
}: {
  variant?: number;
  selected?: boolean;
  animate?: boolean;
  style?: CSSProperties;
}) {
  const shape = OVAL_PATHS[((variant % OVAL_PATHS.length) + OVAL_PATHS.length) % OVAL_PATHS.length] ?? OVAL_PATHS[0]!;
  return (
    <svg
      viewBox="0 0 100 62"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: "-5px -7px",
        width: "calc(100% + 14px)",
        height: "calc(100% + 10px)",
        pointerEvents: "none",
        overflow: "visible",
        transform: `rotate(${shape.tilt}deg)`,
        ...style,
      }}
    >
      {selected && (
        <ellipse
          cx="50"
          cy="31"
          rx="42"
          ry="23"
          fill="rgba(140, 27, 36, 0.08)"
        />
      )}
      <path
        d={shape.main}
        fill="none"
        stroke={COLORS.ink}
        strokeWidth={selected ? 2.65 : 1.75}
        strokeOpacity={selected ? 0.94 : 0.62}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animate ? "sf-oval-draw" : undefined}
      />
      {selected && (
        <path
          d={shape.echo}
          fill="none"
          stroke={COLORS.ink}
          strokeWidth="1.5"
          strokeOpacity="0.58"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animate ? "sf-oval-draw" : undefined}
        />
      )}
    </svg>
  );
}

/**
 * Vertical silver wire paperclip sliding over the top center of the Cover
 * Folder's hero Polaroid (exact match to Reference #1).
 */
export function VerticalPaperclip({ style }: { style?: CSSProperties }) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sf-vclip-${uid}`;
  return (
    <svg
      width="24"
      height="66"
      viewBox="0 0 28 76"
      aria-hidden="true"
      style={{
        display: "block",
        pointerEvents: "none",
        filter: "drop-shadow(0 2px 3px rgba(24, 22, 20, 0.34))",
        ...style,
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6C6D70" />
          <stop offset="32%" stopColor="#EAEAE8" />
          <stop offset="60%" stopColor="#9A9B9F" />
          <stop offset="88%" stopColor="#F5F5F3" />
          <stop offset="100%" stopColor="#5D5E62" />
        </linearGradient>
      </defs>
      {/* Back wire peeking behind the top edge of the photo */}
      <path
        d="M 8 24 L 8 11 C 8 5, 20 5, 20 11 L 20 24"
        fill="none"
        stroke="#78797D"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Front silver wire sliding down onto the Polaroid */}
      <path
        d="M 10 22 L 10 56 C 10 66, 21 66, 21 56 L 21 15 C 21 7, 7 7, 7 15 L 7 49 C 7 56, 16 56, 16 49 L 16 25"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Crisp metallic sheen */}
      <path
        d="M 10.5 24 L 10.5 55 M 20.5 16 L 20.5 54"
        fill="none"
        stroke="rgba(255, 255, 255, 0.65)"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Horizontal silver wire paperclip sliding over the left edge of each Stop
 * Folder's stacked white typewriter index cards (exact match to References #3 & #4).
 */
export function HorizontalPaperclip({ style }: { style?: CSSProperties }) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sf-hclip-${uid}`;
  return (
    <svg
      width="56"
      height="22"
      viewBox="0 0 68 26"
      aria-hidden="true"
      style={{
        display: "block",
        pointerEvents: "none",
        filter: "drop-shadow(0 2px 2.5px rgba(24, 22, 20, 0.28))",
        ...style,
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#65666A" />
          <stop offset="30%" stopColor="#EFEFED" />
          <stop offset="62%" stopColor="#8F9094" />
          <stop offset="86%" stopColor="#F6F6F4" />
          <stop offset="100%" stopColor="#5B5C60" />
        </linearGradient>
      </defs>
      <path
        d="M 19 8 L 53 8 C 61 8, 61 19, 53 19 L 13 19 C 5 19, 5 6, 13 6 L 47 6 C 53 6, 53 14.5, 47 14.5 L 23 14.5"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 16 7.4 L 51 7.4 M 15 18.4 L 51 18.4"
        fill="none"
        stroke="rgba(255, 255, 255, 0.65)"
        strokeWidth="0.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Textured sage-olive masking tape (#9AA86E) with torn left/right edges
 * matching Reference #1. Displays real Creator metadata only when provided.
 */
export function SageMaskingTape({
  text,
  rotate = -3.5,
  style,
}: {
  text?: string | null;
  rotate?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: text ? 148 : 112,
        minHeight: 32,
        padding: text ? "7px 18px" : "7px 14px",
        background: `linear-gradient(125deg, rgba(235, 231, 168, 0.96) 0%, ${COLORS.sageTape} 58%, rgba(220, 215, 146, 0.94) 100%)`,
        boxShadow: "0 3px 8px rgba(31, 29, 27, 0.16)",
        clipPath:
          "polygon(2% 0%, 98% 2%, 100% 22%, 98% 48%, 100% 76%, 98% 100%, 2% 98%, 0% 75%, 2% 48%, 0% 20%)",
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      {text && (
        <span
          style={{
            fontFamily: FONT.typewriter,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: COLORS.ink,
            opacity: 0.86,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: 210,
          }}
        >
          {text}
        </span>
      )}
    </div>
  );
}

/**
 * Hand-drawn black fountain-pen otter illustration from `public/themes/sweet-file/mascot-otter.png`,
 * blended seamlessly via `mix-blend-multiply` onto `#F7F7F5` cardstock or white Polaroid frames.
 */
export function MascotOtterSticker({ size = 56, style }: { size?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        width: size,
        height: size,
        pointerEvents: "none",
        ...style,
      }}
    >
      <Image
        src="/themes/sweet-file/mascot-otter.png"
        alt=""
        fill
        sizes={`${size}px`}
        draggable={false}
        style={{
          objectFit: "contain",
          mixBlendMode: "multiply",
          display: "block",
        }}
      />
    </div>
  );
}
