"use client";

import type { CSSProperties, ReactNode } from "react";
import { COLORS } from "./palette";

/** Glossy burgundy wax seal with organic poured edges and an embossed heart. */
export function WaxSeal({ size = 66, cracked = false, style }: { size?: number; cracked?: boolean; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      aria-hidden="true"
      style={{ display: "block", filter: "drop-shadow(0 5px 10px rgba(68, 8, 16, 0.36))", ...style }}
    >
      <defs>
        <radialGradient id="ln-wax-grad" cx="32%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#c42433" />
          <stop offset="48%" stopColor={COLORS.wax} />
          <stop offset="100%" stopColor={COLORS.waxDark} />
        </radialGradient>
      </defs>
      <path
        d="M42 4 C56 3, 69 9, 75 21 C82 34, 80 51, 71 64 C62 76, 44 81, 29 77 C14 73, 5 61, 4 45 C3 29, 10 15, 23 8 C29 5, 35 4, 42 4 Z"
        fill="url(#ln-wax-grad)"
      />
      <circle cx="42" cy="42" r="25" fill="none" stroke="rgba(255,220,224,0.28)" strokeWidth="2.5" />
      <path d="M23 24 C29 15, 42 12, 52 15" fill="none" stroke="rgba(255, 236, 238, 0.35)" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M42 53.5 C39.5 51, 28.5 43, 28.5 35.5 C28.5 30.5, 32.5 27.5, 36.8 28.6 C39.4 29.3, 41 31.2, 42 33.2 C43 31.2, 44.6 29.3, 47.2 28.6 C51.5 27.5, 55.5 30.5, 55.5 35.5 C55.5 43, 44.5 51, 42 53.5 Z"
        fill="none"
        stroke="rgba(255, 224, 228, 0.65)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {cracked && (
        <path d="M29 14 L39 36 L34 50 L48 70" fill="none" stroke="#260206" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** Single-stem line-art rosebud. */
export function Rosebud({ width = 48, color = COLORS.burgundyBright, style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.42)} viewBox="0 0 76 32" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 21 C20 19, 34 15, 50 15" />
        <path d="M22 18 C25 11, 33 10, 36 14 C32 16, 27 18, 22 18 Z" />
        <path d="M31 17 C35 23, 42 25, 46 21 C41 20, 36 18, 31 17 Z" />
        <path d="M50 15 C53 9, 63 8, 68 14 C64 21, 55 22, 50 15 Z" />
        <path d="M55 13 C58 11, 63 12, 65 15" />
      </g>
    </svg>
  );
}

/** Hand-drawn ribbon bow on the envelope flap. */
export function RibbonBow({ size = 34, color = COLORS.burgundyBright, style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 19 C17 10, 7 11, 9 18 C11 23, 19 22, 24 19 Z" />
        <path d="M24 19 C31 10, 41 11, 39 18 C37 23, 29 22, 24 19 Z" />
        <circle cx="24" cy="19.5" r="2" fill={color} />
        <path d="M22.5 21 C19 29, 17 36, 15 43" />
        <path d="M25.5 21 C29 29, 31 35, 34 42" />
      </g>
    </svg>
  );
}

/** Vintage perforated botanical rose postage stamp. */
export function VintageStamp({ width = 56, style }: { width?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height: Math.round(width * 1.2),
        background: COLORS.cream,
        padding: 4,
        boxShadow: "0 4px 12px rgba(72, 16, 24, 0.18)",
        borderRadius: 2,
        border: "1.5px dotted rgba(125, 20, 33, 0.3)",
        ...style,
      }}
    >
      <svg viewBox="0 0 52 64" width="100%" height="100%">
        <rect width="52" height="64" fill="#231c1d" />
        <g fill="none" stroke="#efe8df" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
          <path d="M26 52 C25 42, 26 35, 26 28" />
          <path d="M25.5 44 C19 42, 15 37, 17 33 C21 34, 24 38, 25.5 44 Z" fill="rgba(239,232,223,0.16)" />
          <path d="M26.5 39 C33 37, 37 32, 35 28 C31 29, 28 33, 26.5 39 Z" fill="rgba(239,232,223,0.16)" />
          <path d="M26 29 C17 28, 13 21, 18 15 C22 10, 30 10, 34 15 C39 21, 35 28, 26 29 Z" fill="rgba(239,232,223,0.12)" />
          <path d="M26 26 C20 25, 18 19, 22 15.5 C25.5 12.5, 31 15, 31 19.5 C31 23, 28.5 25.5, 26 26 Z" />
          <circle cx="26" cy="19" r="1.4" fill="#efe8df" />
        </g>
        <text x="46" y="58.5" textAnchor="end" fontSize="6.5" fill="#efe8df" fontFamily="sans-serif" opacity="0.8">
          02·14
        </text>
      </svg>
    </div>
  );
}

/** Sketchy hand-colored burgundy heart. */
export function SketchHeart({
  size = 24,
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
      <path d="M14 15 L19 25 M17 13 L23 28" stroke="rgba(255,235,235,0.26)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Hand-drawn curved pencil arrow. */
export function CurvedArrow({ width = 68, color = COLORS.inkSoft, style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.56)} viewBox="0 0 90 50" aria-hidden="true" style={{ display: "block", ...style }}>
      <path d="M10 10 C5 34, 24 44, 52 31 C64 25, 72 20, 80 16" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M66 13 L81 15.5 L72 28" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Hand-drawn red heart circle around the selected calendar date. */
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
        fill="rgba(140, 26, 40, 0.09)"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ln-heart-draw"
      />
    </svg>
  );
}

/** Cream postage-stamp photo frame. */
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
        background: "#fffdf9",
        padding: "8px 8px 10px",
        borderRadius: 2,
        boxShadow: "0 8px 20px rgba(45, 16, 20, 0.14)",
        border: "1.5px dotted rgba(140, 26, 40, 0.28)",
        ...style,
      }}
    >
      <div style={{ overflow: "hidden", borderRadius: 1, background: COLORS.creamDeep }}>{children}</div>
      {caption && (
        <p style={{ marginTop: 6, textAlign: "center", fontFamily: "var(--ln-pen)", fontSize: 21, lineHeight: 1.1, color: COLORS.inkSoft }}>
          {caption}
        </p>
      )}
    </div>
  );
}

/** Spinning vinyl record peeking out of a square album sleeve. */
export function VinylSleeve({ coverUrl, size = 78 }: { coverUrl: string; size?: number }) {
  const discSize = Math.round(size * 0.94);
  return (
    <div style={{ position: "relative", width: Math.round(size * 1.46), height: size, flexShrink: 0 }}>
      <svg
        width={discSize}
        height={discSize}
        viewBox="0 0 80 80"
        aria-hidden="true"
        className="ln-vinyl-spin"
        style={{ position: "absolute", right: 0, top: Math.round((size - discSize) / 2), filter: "drop-shadow(0 5px 10px rgba(0,0,0,0.4))" }}
      >
        <circle cx="40" cy="40" r="38" fill="#151113" stroke="#2d2326" strokeWidth="1.5" />
        <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="40" cy="40" r="23" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.9" />
        <path d="M16 18 A32 32 0 0 1 44 8" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="40" r="12.5" fill={COLORS.burgundyBright} />
        <circle cx="40" cy="40" r="3.2" fill={COLORS.cream} />
      </svg>
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: size,
          height: size,
          borderRadius: 3,
          overflow: "hidden",
          background: "#26060b",
          border: "1px solid rgba(250, 244, 236, 0.28)",
          boxShadow: "4px 4px 14px rgba(0, 0, 0, 0.36)",
        }}
      >
        <img src={coverUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
    </div>
  );
}

/** Torn-edge masking-tape strip. */
export function MaskingTape({ width = 96, height = 24, style }: { width?: number; height?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: "linear-gradient(135deg, rgba(236, 224, 198, 0.9), rgba(220, 204, 174, 0.8))",
        boxShadow: "0 2px 5px rgba(45, 24, 20, 0.12)",
        clipPath: "polygon(2% 0%, 98% 2%, 100% 24%, 97% 50%, 100% 78%, 97% 100%, 3% 98%, 0% 72%, 3% 45%, 0% 18%)",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
