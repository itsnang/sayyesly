"use client";

import type { CSSProperties, ReactNode } from "react";
import { COLORS } from "./palette";

/** Glossy burgundy wax seal with organic poured edges and an embossed heart monogram. */
export function WaxSeal({
  size = 68,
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
      viewBox="0 0 84 84"
      aria-hidden="true"
      style={{
        display: "block",
        filter: "drop-shadow(0 6px 12px rgba(68, 8, 16, 0.44))",
        ...style,
      }}
    >
      <defs>
        <radialGradient id="ln-wax-grad" cx="32%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#c92736" />
          <stop offset="46%" stopColor={COLORS.wax} />
          <stop offset="100%" stopColor={COLORS.waxDark} />
        </radialGradient>
        <linearGradient id="ln-wax-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,216,220,0.52)" />
          <stop offset="50%" stopColor="rgba(120,10,20,0.08)" />
          <stop offset="100%" stopColor="rgba(40,2,8,0.62)" />
        </linearGradient>
      </defs>
      {/* Organic poured wax silhouette with melted outer lip */}
      <path
        d="M42 4 C56 3, 69 9, 75 21 C82 34, 80 51, 71 64 C62 76, 44 81, 29 77 C14 73, 5 61, 4 45 C3 29, 10 15, 23 8 C29 5, 35 4, 42 4 Z"
        fill="url(#ln-wax-grad)"
      />
      {/* Raised inner stamp ring */}
      <circle cx="42" cy="42" r="26" fill="none" stroke="url(#ln-wax-rim)" strokeWidth="3.5" />
      <circle cx="42" cy="42" r="22.5" fill="none" stroke="rgba(255,224,228,0.22)" strokeWidth="1" />
      {/* Gloss specular highlight */}
      <path
        d="M22 25 C28 15, 42 12, 53 15"
        fill="none"
        stroke="rgba(255, 236, 238, 0.4)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Embossed calligraphic heart */}
      <path
        d="M42 54 C39.5 51.5, 28 43, 28 35.5 C28 30.2, 32.2 27.2, 36.5 28.4 C39.3 29.2, 41 31.2, 42 33.2 C43 31.2, 44.7 29.2, 47.5 28.4 C51.8 27.2, 56 30.2, 56 35.5 C56 43, 44.5 51.5, 42 54 Z"
        fill="none"
        stroke="rgba(255, 224, 228, 0.68)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {cracked && (
        <path
          d="M29 14 L39 36 L34 50 L48 70"
          fill="none"
          stroke="#260206"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

/** Delicate single-stem line-art rosebud. */
export function Rosebud({ width = 52, color = COLORS.burgundyBright, style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.42)} viewBox="0 0 76 32" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 21 C20 19, 34 15, 50 15" />
        <path d="M22 18 C25 11, 33 10, 36 14 C32 16, 27 18, 22 18 Z" />
        <path d="M31 17 C35 23, 42 25, 46 21 C41 20, 36 18, 31 17 Z" />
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
      <g fill="none" stroke={color} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 19 C17 10, 7 11, 9 18 C11 23, 19 22, 24 19 Z" />
        <path d="M24 19 C31 10, 41 11, 39 18 C37 23, 29 22, 24 19 Z" />
        <circle cx="24" cy="19.5" r="2.1" fill={color} />
        <path d="M22.5 21 C19 29, 17 36, 15 43" />
        <path d="M25.5 21 C29 29, 31 35, 34 42" />
      </g>
    </svg>
  );
}

/** Vintage perforated botanical rose postage stamp with fine engraved petals. */
export function VintageStamp({ width = 62, style }: { width?: number; style?: CSSProperties }) {
  const height = Math.round(width * 1.2);
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: COLORS.cream,
        padding: 5,
        boxShadow: "0 5px 14px rgba(72, 16, 24, 0.22)",
        borderRadius: 2,
        border: "1.5px dotted rgba(125, 20, 33, 0.32)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <svg viewBox="0 0 52 64" width="100%" height="100%">
        <rect width="52" height="64" fill="#231c1d" />
        <rect x="2.5" y="2.5" width="47" height="59" fill="none" stroke="rgba(248,243,235,0.28)" strokeWidth="0.8" />
        {/* Engraved monochrome rose botanical */}
        <g fill="none" stroke="#efe8df" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
          {/* Stem & leaves */}
          <path d="M26 52 C25 42, 26 35, 26 28" />
          <path d="M25.5 44 C19 42, 15 37, 17 33 C21 34, 24 38, 25.5 44 Z" fill="rgba(239,232,223,0.16)" />
          <path d="M26.5 39 C33 37, 37 32, 35 28 C31 29, 28 33, 26.5 39 Z" fill="rgba(239,232,223,0.16)" />
          {/* Layered rose petals */}
          <path d="M26 29 C17 28, 13 21, 18 15 C22 10, 30 10, 34 15 C39 21, 35 28, 26 29 Z" fill="rgba(239,232,223,0.12)" />
          <path d="M26 26 C20 25, 18 19, 22 15.5 C25.5 12.5, 31 15, 31 19.5 C31 23, 28.5 25.5, 26 26 Z" />
          <path d="M25.5 22 C22.5 21, 22 18, 24.5 16.5 C27 15.5, 29 18, 27.5 20.5" />
          <circle cx="26" cy="19" r="1.4" fill="#efe8df" />
        </g>
        <text x="6" y="10.5" fontSize="5.5" fill="#efe8df" fontFamily="serif" letterSpacing="0.8" opacity="0.75">
          POSTA
        </text>
        <text x="46" y="58.5" textAnchor="end" fontSize="6.5" fill="#efe8df" fontFamily="serif" opacity="0.88">
          02·14
        </text>
      </svg>
    </div>
  );
}

/** Realistic silver metal binder clip clamping onto the edge of a scrapbook sheet. */
export function MetalBinderClip({ style }: { style?: CSSProperties }) {
  return (
    <svg width="34" height="58" viewBox="0 0 34 58" aria-hidden="true" style={{ display: "block", ...style }}>
      <defs>
        <linearGradient id="ln-clip-metal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6c6968" />
          <stop offset="28%" stopColor="#e8e5e2" />
          <stop offset="56%" stopColor="#b9b5b2" />
          <stop offset="85%" stopColor="#f3f1ee" />
          <stop offset="100%" stopColor="#85817f" />
        </linearGradient>
      </defs>
      {/* Wire handle peeking left */}
      <path
        d="M12 18 C3 19, 2 24, 2 29 C2 34, 3 39, 12 40"
        fill="none"
        stroke="#d5d2cf"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Main clamped metal jaw */}
      <rect
        x="10"
        y="6"
        width="22"
        height="46"
        rx="3"
        fill="url(#ln-clip-metal)"
        stroke="rgba(35, 25, 25, 0.32)"
        strokeWidth="1"
      />
      {/* Highlight ridge */}
      <line x1="16" y1="8" x2="16" y2="50" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" />
      <line x1="25" y1="8" x2="25" y2="50" stroke="rgba(40,32,32,0.18)" strokeWidth="1" />
    </svg>
  );
}

/** Hand-drawn lipstick kiss stamp accent (inspired by the crimson Valentine calendar reference). */
export function KissMark({ size = 40, color = "#e5b07c", style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={Math.round(size * 0.68)} viewBox="0 0 64 44" aria-hidden="true" style={{ display: "block", ...style }}>
      {/* Upper lip */}
      <path
        d="M6 21 C14 13, 22 8, 28 12 C30 13.5, 31 14, 32 14 C33 14, 34 13.5, 36 12 C42 8, 50 13, 58 21 C50 19.5, 42 18.5, 32 19.8 C22 18.5, 14 19.5, 6 21 Z"
        fill={color}
        opacity="0.86"
      />
      {/* Lower lip */}
      <path
        d="M10 24.5 C20 23.8, 44 23.8, 54 24.5 C48 33.5, 40 38, 32 38 C24 38, 16 33.5, 10 24.5 Z"
        fill={color}
        opacity="0.78"
      />
      {/* Subtle crease strokes */}
      <path d="M22 28 L24 34 M32 27 L32 35 M42 28 L40 34" stroke="rgba(95,12,22,0.35)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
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
      <path
        d="M14 15 L19 25 M17 13 L23 28 M27 14 L24 24"
        stroke="rgba(255,235,235,0.28)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hand-drawn curved pencil arrow pointing toward a memory caption. */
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

/** Hand-drawn wavy thread connector between editorial plan memories (Ref #4 "Our Love Story"). */
export function WavyHeartThread({ color = COLORS.burgundyBright, style }: { color?: string; style?: CSSProperties }) {
  return (
    <svg width="100%" height="26" viewBox="0 0 260 26" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block", ...style }}>
      <path
        d="M6 14 C48 2, 84 24, 126 13 C168 2, 212 24, 254 12"
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeDasharray="4 4"
        opacity="0.55"
      />
      <path
        d="M130 18 C128 16, 124 13, 124.5 10.5 C125 8.5, 127.5 8, 129 9.6 L130 10.6 L131 9.6 C132.5 8, 135 8.5, 135.5 10.5 C136 13, 132 16, 130 18 Z"
        fill={color}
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
        inset: -5,
        width: "calc(100% + 10px)",
        height: "calc(100% + 10px)",
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <path
        d="M24 39 C15 33, 5 24, 6.5 14.5 C7.5 8.5, 13.5 6, 18.5 9.2 C21.2 10.9, 23 13.2, 24 15.2 C25.2 13, 27.2 10.6, 30 9 C35.2 6.2, 41 9, 41.5 15 C42.2 24.5, 32.5 33.5, 24 39 Z"
        fill="rgba(165, 22, 38, 0.11)"
        stroke={color}
        strokeWidth="2.3"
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
        padding: "9px 9px 11px",
        borderRadius: 2,
        boxShadow: "0 10px 24px rgba(24, 3, 7, 0.24)",
        border: "1.5px dotted rgba(125, 20, 33, 0.34)",
        ...style,
      }}
    >
      <div style={{ overflow: "hidden", borderRadius: 1, background: COLORS.creamDeep }}>{children}</div>
      {caption && (
        <p
          style={{
            marginTop: 7,
            textAlign: "center",
            fontFamily: "var(--ln-hand)",
            fontSize: 16,
            lineHeight: 1.15,
            color: COLORS.inkSoft,
          }}
        >
          {caption}
        </p>
      )}
    </div>
  );
}

/** Large high-craft spinning vinyl record sliding half-way out of its square album sleeve. */
export function VinylSleeve({ coverUrl, size = 86 }: { coverUrl: string; size?: number }) {
  const discSize = Math.round(size * 0.94);
  const totalWidth = Math.round(size * 1.48);
  return (
    <div
      style={{
        position: "relative",
        width: totalWidth,
        height: size,
        flexShrink: 0,
      }}
    >
      {/* Peeking grooved vinyl record */}
      <svg
        width={discSize}
        height={discSize}
        viewBox="0 0 80 80"
        aria-hidden="true"
        className="ln-vinyl-spin"
        style={{
          position: "absolute",
          right: 0,
          top: Math.round((size - discSize) / 2),
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.5))",
        }}
      >
        <circle cx="40" cy="40" r="38" fill="#141012" stroke="#2f2528" strokeWidth="1.5" />
        <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="40" cy="40" r="27" fill="none" stroke="rgba(255,255,255,0.11)" strokeWidth="0.9" />
        <circle cx="40" cy="40" r="22" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.9" />
        <circle cx="40" cy="40" r="17" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="0.8" />
        {/* Realistic diagonal specular sheen wedges */}
        <path d="M16 18 A32 32 0 0 1 44 8" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M64 62 A32 32 0 0 1 36 72" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2.8" strokeLinecap="round" />
        {/* Crimson center label */}
        <circle cx="40" cy="40" r="13" fill={COLORS.burgundyBright} />
        <circle cx="40" cy="40" r="10" fill="none" stroke="rgba(250,244,236,0.38)" strokeWidth="0.8" />
        <circle cx="40" cy="40" r="3.4" fill={COLORS.cream} />
      </svg>

      {/* Square album sleeve in front */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: size,
          height: size,
          borderRadius: 3,
          overflow: "hidden",
          background: "#26060b",
          border: "1px solid rgba(250, 244, 236, 0.32)",
          boxShadow: "6px 6px 16px rgba(0, 0, 0, 0.48)",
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

/** Translucent torn-edge masking-tape strip for taping photos onto the sheet. */
export function MaskingTape({ width = 104, height = 26, style }: { width?: number; height?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: "linear-gradient(135deg, rgba(236, 224, 198, 0.9), rgba(220, 204, 174, 0.8))",
        boxShadow: "0 2px 6px rgba(45, 24, 20, 0.14)",
        clipPath: "polygon(2% 0%, 98% 2%, 100% 24%, 97% 50%, 100% 78%, 97% 100%, 3% 98%, 0% 72%, 3% 45%, 0% 18%)",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
