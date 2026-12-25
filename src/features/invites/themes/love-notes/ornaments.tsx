"use client";

import type { CSSProperties, ReactNode } from "react";
import { COLORS } from "./palette";

/** Glossy burgundy wax seal with organic poured edges and an embossed heart monogram. */
export function WaxSeal({
  size = 64,
  cracked = false,
  style,
}: {
  size?: number;
  cracked?: boolean;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{
        display: "block",
        filter: "drop-shadow(0 5px 10px rgba(72, 10, 18, 0.38))",
        ...style,
      }}
    >
      <defs>
        <radialGradient id="ln-wax-grad" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#b92230" />
          <stop offset="48%" stopColor={COLORS.wax} />
          <stop offset="100%" stopColor={COLORS.waxDark} />
        </radialGradient>
        <linearGradient id="ln-wax-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,210,215,0.45)" />
          <stop offset="50%" stopColor="rgba(120,10,20,0.08)" />
          <stop offset="100%" stopColor="rgba(40,2,8,0.55)" />
        </linearGradient>
      </defs>
      {/* Organic poured wax silhouette */}
      <path
        d="M41 5 C54 4, 67 11, 72 23 C78 36, 75 53, 66 64 C56 74, 40 77, 26 73 C13 69, 6 57, 5 43 C4 28, 12 15, 24 9 C30 6, 35 5, 41 5 Z"
        fill="url(#ln-wax-grad)"
      />
      {/* Raised inner stamp ring */}
      <circle cx="40" cy="40" r="24" fill="none" stroke="url(#ln-wax-rim)" strokeWidth="3.2" />
      <circle cx="40" cy="40" r="21" fill="none" stroke="rgba(255,220,224,0.22)" strokeWidth="1" />
      {/* Gloss specular arc */}
      <path
        d="M22 25 C28 16, 40 13, 50 16"
        fill="none"
        stroke="rgba(255, 232, 235, 0.35)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Embossed calligraphic heart */}
      <path
        d="M40 52 C38 50, 27 42, 27 34.5 C27 29.5, 31 26.5, 35 27.5 C37.6 28.2, 39.2 30.2, 40 32 C40.8 30.2, 42.4 28.2, 45 27.5 C49 26.5, 53 29.5, 53 34.5 C53 42, 42 50, 40 52 Z"
        fill="none"
        stroke="rgba(255, 224, 228, 0.62)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {cracked && (
        <path
          d="M28 14 L38 34 L33 48 L46 68"
          fill="none"
          stroke="#2d0308"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/** Delicate single-stem line-art rosebud, inspired by the top of the cream Valentine card. */
export function Rosebud({ width = 52, color = COLORS.burgundyBright, style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.42)} viewBox="0 0 76 32" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        {/* Stem curving left */}
        <path d="M6 21 C20 19, 34 15, 50 15" />
        {/* Two small leaves */}
        <path d="M22 18 C25 11, 33 10, 36 14 C32 16, 27 18, 22 18 Z" />
        <path d="M31 17 C35 23, 42 25, 46 21 C41 20, 36 18, 31 17 Z" />
        {/* Rosebud petals */}
        <path d="M50 15 C53 9, 63 8, 68 14 C64 21, 55 22, 50 15 Z" />
        <path d="M55 13 C58 11, 63 12, 65 15" />
        <path d="M53 16 C57 18, 62 17, 65 15" />
      </g>
    </svg>
  );
}

/** Delicate hand-drawn crimson ribbon bow tucked onto the envelope flap. */
export function RibbonBow({ size = 38, color = COLORS.burgundyBright, style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Left & right loops */}
        <path d="M24 19 C17 10, 7 11, 9 18 C11 23, 19 22, 24 19 Z" />
        <path d="M24 19 C31 10, 41 11, 39 18 C37 23, 29 22, 24 19 Z" />
        {/* Center knot */}
        <circle cx="24" cy="19.5" r="2.2" fill={color} />
        {/* Trailing tails */}
        <path d="M22.5 21 C19 29, 17 36, 15 43" />
        <path d="M25.5 21 C29 29, 31 35, 34 42" />
      </g>
    </svg>
  );
}

/** Vintage perforated floral postage stamp tucked on the envelope edge. */
export function VintageStamp({ width = 62, style }: { width?: number; style?: CSSProperties }) {
  const height = Math.round(width * 1.18);
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: COLORS.cream,
        padding: 5,
        boxShadow: "0 4px 12px rgba(72, 16, 24, 0.2)",
        backgroundImage:
          "radial-gradient(circle at 0 50%, transparent 2.5px, #f8f3eb 2.8px), radial-gradient(circle at 100% 50%, transparent 2.5px, #f8f3eb 2.8px)",
        borderRadius: 2,
        border: "1px dashed rgba(125, 20, 33, 0.25)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <svg viewBox="0 0 48 58" width="100%" height="100%">
        <rect width="48" height="58" fill="#2c2526" />
        {/* Soft monochrome botanical blossom cluster */}
        <circle cx="18" cy="20" r="8" fill="#ece6df" opacity="0.9" />
        <circle cx="30" cy="17" r="7" fill="#d9d0c7" opacity="0.88" />
        <circle cx="26" cy="30" r="9" fill="#f3eee8" opacity="0.92" />
        <circle cx="14" cy="36" r="6.5" fill="#cfc5bc" opacity="0.82" />
        <circle cx="35" cy="40" r="7" fill="#e6dfd7" opacity="0.85" />
        <circle cx="18" cy="20" r="2.2" fill="#423638" />
        <circle cx="30" cy="17" r="2" fill="#423638" />
        <circle cx="26" cy="30" r="2.5" fill="#423638" />
        <circle cx="14" cy="36" r="1.8" fill="#423638" />
        <circle cx="35" cy="40" r="2" fill="#423638" />
        <text x="43" y="54" textAnchor="end" fontSize="6" fill="#f8f3eb" fontFamily="serif" opacity="0.85">
          14¢
        </text>
      </svg>
    </div>
  );
}

/** Sketchy hand-colored burgundy heart matching the [LOVE NOTES] zine sheet. */
export function SketchHeart({
  size = 28,
  color = COLORS.burgundyBright,
  rotate = 0,
  style,
}: {
  size?: number;
  color?: string;
  rotate?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      aria-hidden="true"
      style={{ display: "block", transform: `rotate(${rotate}deg)`, ...style }}
    >
      <path
        d="M22 37 C17 32, 8 24, 9 15 C9.5 10, 14 7.5, 18.5 10 C20.5 11.2, 21.6 13.5, 22.3 16 C23.2 12.8, 25.4 9.5, 29 9 C33.5 8.5, 36.5 12.5, 35.5 17.5 C34.5 24, 26.5 32, 22 37 Z"
        fill={color}
      />
      {/* Hand-drawn crayon hatch highlight */}
      <path
        d="M14 15 L19 25 M17 13 L23 28 M27 14 L24 24"
        stroke="rgba(255,235,235,0.28)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hand-drawn curved pencil arrow pointing right/up toward a memory caption. */
export function CurvedArrow({ width = 76, color = COLORS.inkSoft, style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.56)} viewBox="0 0 90 50" aria-hidden="true" style={{ display: "block", ...style }}>
      <path
        d="M10 10 C5 34, 24 44, 52 31 C64 25, 72 20, 80 16"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M66 13 L81 15.5 L72 28"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Hand-drawn red heart circle that wraps the Recipient's selected date on the calendar grid. */
export function HeartDateCircle({ color = COLORS.burgundyBright }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 48 44"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: -4,
        width: "calc(100% + 8px)",
        height: "calc(100% + 8px)",
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <path
        d="M24 39 C15 33, 5 24, 6.5 14.5 C7.5 8.5, 13.5 6, 18.5 9.2 C21.2 10.9, 23 13.2, 24 15.2 C25.2 13, 27.2 10.6, 30 9 C35.2 6.2, 41 9, 41.5 15 C42.2 24.5, 32.5 33.5, 24 39 Z"
        fill="rgba(125, 20, 33, 0.08)"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ln-heart-draw"
      />
    </svg>
  );
}

/** Cream postage-stamp scalloped photo frame inspired by the magazine's stamp memories. */
export function ScallopedStampFrame({
  children,
  caption,
  style,
}: {
  children: ReactNode;
  caption?: string | undefined;
  style?: CSSProperties | undefined;
}) {
  return (
    <div
      style={{
        position: "relative",
        background: COLORS.cream,
        padding: 11,
        borderRadius: 3,
        boxShadow: "0 10px 26px rgba(24, 3, 7, 0.36)",
        backgroundImage:
          "radial-gradient(circle at 0 6px, transparent 3.2px, #f8f3eb 3.5px), radial-gradient(circle at 100% 6px, transparent 3.2px, #f8f3eb 3.5px)",
        backgroundSize: "100% 12px",
        border: "1.5px dashed rgba(125, 20, 33, 0.28)",
        ...style,
      }}
    >
      <div style={{ overflow: "hidden", borderRadius: 2, background: COLORS.creamDeep }}>{children}</div>
      {caption && (
        <p
          style={{
            marginTop: 7,
            textAlign: "center",
            fontFamily: "var(--ln-hand)",
            fontSize: 16,
            lineHeight: 1.2,
            color: COLORS.inkSoft,
          }}
        >
          {caption}
        </p>
      )}
    </div>
  );
}

/** Spinning vinyl disc peeking out from behind a square album sleeve. */
export function VinylSleeve({ coverUrl }: { coverUrl: string }) {
  return (
    <div
      style={{
        position: "relative",
        width: 92,
        height: 64,
        flexShrink: 0,
      }}
    >
      {/* Peeking grooved vinyl record */}
      <svg
        width="60"
        height="60"
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="ln-vinyl-spin"
        style={{
          position: "absolute",
          right: 2,
          top: 2,
          filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.45))",
        }}
      >
        <circle cx="32" cy="32" r="30" fill="#171214" stroke="#2d2326" strokeWidth="1.5" />
        <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        <circle cx="32" cy="32" r="14" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
        {/* Glossy vinyl sheen */}
        <path d="M14 14 A25 25 0 0 1 36 8" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2.4" strokeLinecap="round" />
        {/* Crimson center label */}
        <circle cx="32" cy="32" r="10.5" fill={COLORS.burgundyBright} />
        <circle cx="32" cy="32" r="3.2" fill={COLORS.cream} />
      </svg>

      {/* Square album sleeve in front */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: 64,
          height: 64,
          borderRadius: 4,
          overflow: "hidden",
          background: "#26060b",
          border: "1px solid rgba(250, 244, 236, 0.28)",
          boxShadow: "4px 4px 12px rgba(0, 0, 0, 0.42)",
        }}
      >
        <img
          src={coverUrl}
          alt="Song cover"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>
    </div>
  );
}

/** Diagonal translucent masking-tape strip for taping the photo-booth strip onto the sheet. */
export function MaskingTape({ style }: { style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: 104,
        height: 28,
        background: "linear-gradient(135deg, rgba(235, 223, 198, 0.88), rgba(224, 209, 180, 0.78))",
        boxShadow: "0 2px 6px rgba(45, 24, 20, 0.14)",
        borderLeft: "1px dashed rgba(170, 150, 120, 0.4)",
        borderRight: "1px dashed rgba(170, 150, 120, 0.4)",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
