"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { COLORS } from "./palette";

/** Glossy deep-red poured wax seal (Ref #1) with tactile spring-split halves & wax-stamp press. */
export function WaxSeal({
  size = 62,
  cracked = false,
  pressed = false,
  style,
}: {
  size?: number;
  cracked?: boolean;
  pressed?: boolean;
  style?: CSSProperties;
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `ln-wax-${uid}`;
  const leftClipId = `ln-wax-l-${uid}`;
  const rightClipId = `ln-wax-r-${uid}`;

  const sealBody = (
    <>
      <path
        d="M41 5 C55 3, 70 10, 76 23 C81 36, 79 53, 69 66 C59 77, 42 81, 27 76 C13 71, 5 58, 5 43 C5 27, 13 13, 25 8 C31 5, 36 5, 41 5 Z"
        fill={`url(#${gradId})`}
      />
      <circle cx="42" cy="42" r="24" fill="none" stroke="rgba(255,214,218,0.34)" strokeWidth="2.6" />
      <circle cx="42" cy="42" r="20.5" fill="none" stroke="rgba(55,4,10,0.45)" strokeWidth="1.2" />
      <path d="M23 24 C29 15, 42 12, 52 15" fill="none" stroke="rgba(255,236,238,0.42)" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M42 52.5 C39.5 50, 29 42.5, 29 35.5 C29 30.8, 32.8 28, 36.8 29 C39.4 29.6, 41 31.4, 42 33.4 C43 31.4, 44.6 29.6, 47.2 29 C51.2 28, 55 30.8, 55 35.5 C55 42.5, 44.5 50, 42 52.5 Z"
        fill="none"
        stroke="rgba(255,222,226,0.72)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      aria-hidden="true"
      style={{
        display: "block",
        overflow: "visible",
        filter: pressed
          ? "drop-shadow(0 1px 2px rgba(64, 6, 12, 0.52))"
          : "drop-shadow(0 5px 9px rgba(64, 6, 12, 0.42))",
        transform: pressed ? "scale(0.84) translateY(1px)" : "scale(1)",
        transition: "transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.16s ease",
        ...style,
      }}
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="24%" r="74%">
          <stop offset="0%" stopColor={COLORS.waxBright} />
          <stop offset="48%" stopColor={COLORS.wax} />
          <stop offset="100%" stopColor={COLORS.waxDark} />
        </radialGradient>
        <clipPath id={leftClipId}>
          <path d="M0 0 L41 0 L37 22 L44 41 L36 60 L43 84 L0 84 Z" />
        </clipPath>
        <clipPath id={rightClipId}>
          <path d="M41 0 L84 0 L84 84 L43 84 L36 60 L44 41 L37 22 Z" />
        </clipPath>
      </defs>

      {!cracked ? (
        sealBody
      ) : (
        <>
          {/* Left snapped half springing apart */}
          <g className="ln-wax-half-left" style={{ transformOrigin: "32px 42px" }}>
            <g clipPath={`url(#${leftClipId})`}>{sealBody}</g>
            <path
              d="M40 6 L37 22 L44 41 L36 60 L42 78"
              fill="none"
              stroke="rgba(42, 3, 8, 0.72)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          {/* Right snapped half springing apart */}
          <g className="ln-wax-half-right" style={{ transformOrigin: "52px 42px" }}>
            <g clipPath={`url(#${rightClipId})`}>{sealBody}</g>
            <path
              d="M41 6 L38 22 L45 41 L37 60 L43 78"
              fill="none"
              stroke="rgba(255, 206, 212, 0.35)"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          {/* Tiny wax crumbs popping out of the seam */}
          <circle cx="38" cy="18" r="2.2" fill={COLORS.waxBright} className="ln-wax-fleck-a" style={{ opacity: 0 }} />
          <circle cx="46" cy="52" r="1.9" fill={COLORS.wax} className="ln-wax-fleck-b" style={{ opacity: 0 }} />
          <circle cx="39" cy="68" r="1.6" fill={COLORS.waxBright} className="ln-wax-fleck-c" style={{ opacity: 0 }} />
        </>
      )}
    </svg>
  );
}

/** Delicate single-stem line-art rosebud sitting above the poem on Ref #1's card. */
export function Rosebud({ width = 46, color = "#6d2128", style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.42)} viewBox="0 0 76 32" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 20 C22 18, 36 15, 50 15" />
        <path d="M22 18 C25 11, 33 10, 36 14 C32 16, 27 18, 22 18 Z" />
        <path d="M31 17 C35 23, 42 25, 46 21 C41 20, 36 18, 31 17 Z" />
        <path d="M50 15 C53 9, 63 8, 68 14 C64 21, 55 22, 50 15 Z" />
        <path d="M55 13 C58 11, 63 12, 65 15" />
      </g>
    </svg>
  );
}

/** Tiny hand-drawn red ribbon bow on Ref #1's right flap. */
export function RibbonBow({ size = 34, color = "#9c1420", style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ display: "block", ...style }}>
      <g fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 19 C17 10, 7 11, 9 18 C11 23, 19 22, 24 19 Z" />
        <path d="M24 19 C31 10, 41 11, 39 18 C37 23, 29 22, 24 19 Z" />
        <circle cx="24" cy="19.5" r="2.1" fill={color} />
        <path d="M22.5 21 C19 29, 17 36, 15 43" />
        <path d="M25.5 21 C29 29, 31 35, 34 42" />
      </g>
    </svg>
  );
}

/** Perforated monochrome floral postage stamp sticking off Ref #1's right edge. */
export function FloralStamp({ width = 58, style }: { width?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height: Math.round(width * 1.15),
        background: "#faf7f2",
        padding: 4,
        boxShadow: "0 5px 14px rgba(64, 14, 20, 0.2)",
        backgroundImage:
          "radial-gradient(circle at 4px 0, transparent 2px, #faf7f2 2.2px), radial-gradient(circle at 4px 100%, transparent 2px, #faf7f2 2.2px)",
        border: "1.5px dotted rgba(80, 60, 60, 0.35)",
        ...style,
      }}
    >
      <svg viewBox="0 0 56 64" width="100%" height="100%">
        <rect width="56" height="64" fill="#1e1b1c" />
        {/* Vintage B&W hydrangea / rose cluster look */}
        <g fill="#ece8e2" opacity="0.92">
          <circle cx="20" cy="18" r="5" />
          <circle cx="27" cy="14" r="5.5" />
          <circle cx="34" cy="19" r="5" />
          <circle cx="27" cy="23" r="5" />
          <circle cx="17" cy="28" r="4.5" fill="#d5cfc8" />
          <circle cx="39" cy="28" r="5.5" />
          <circle cx="31" cy="34" r="5.5" />
          <circle cx="22" cy="39" r="5" fill="#dfd9d2" />
          <circle cx="38" cy="43" r="5" />
          <circle cx="28" cy="48" r="5" fill="#cfc9c2" />
          <circle cx="16" cy="50" r="4" fill="#beb8b1" />
        </g>
        <g fill="#2d2728" opacity="0.7">
          <circle cx="20" cy="18" r="1.4" />
          <circle cx="27" cy="14" r="1.5" />
          <circle cx="34" cy="19" r="1.4" />
          <circle cx="27" cy="23" r="1.5" />
          <circle cx="39" cy="28" r="1.5" />
          <circle cx="31" cy="34" r="1.6" />
          <circle cx="22" cy="39" r="1.4" />
          <circle cx="38" cy="43" r="1.4" />
        </g>
      </svg>
    </div>
  );
}

/** Realistic silver binder clip clamping the left side of Ref #2's [LOVE NOTES] sheet. */
export function MetalBinderClip({ style }: { style?: CSSProperties }) {
  return (
    <svg width="36" height="64" viewBox="0 0 36 64" aria-hidden="true" style={{ display: "block", ...style }}>
      <defs>
        <linearGradient id="ln-clip-steel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#666362" />
          <stop offset="30%" stopColor="#eceae8" />
          <stop offset="56%" stopColor="#b8b4b1" />
          <stop offset="86%" stopColor="#f6f4f2" />
          <stop offset="100%" stopColor="#807c7a" />
        </linearGradient>
      </defs>
      <path d="M12 20 C3 21, 2 26, 2 32 C2 38, 3 43, 12 44" fill="none" stroke="#d8d5d2" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="10" y="6" width="24" height="52" rx="3" fill="url(#ln-clip-steel)" stroke="rgba(30,22,22,0.32)" strokeWidth="1" />
      <line x1="17" y1="8" x2="17" y2="56" stroke="rgba(255,255,255,0.7)" strokeWidth="1.3" />
      <line x1="27" y1="8" x2="27" y2="56" stroke="rgba(35,28,28,0.18)" strokeWidth="1" />
    </svg>
  );
}

/** Crayon-hatched dark burgundy heart matching Ref #2. */
export function SketchHeart({ size = 28, color = "#7c1118", rotate = 0, style }: { size?: number; color?: string; rotate?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" style={{ display: "block", transform: `rotate(${rotate}deg)`, ...style }}>
      <path
        d="M22 37 C17 32, 8 24, 9 15 C9.5 10, 14 7.5, 18.5 10 C20.5 11.2, 21.6 13.5, 22.3 16 C23.2 12.8, 25.4 9.5, 29 9 C33.5 8.5, 36.5 12.5, 35.5 17.5 C34.5 24, 26.5 32, 22 37 Z"
        fill={color}
      />
      <path d="M14 14 L20 26 M17 12 L24 30 M27 14 L24 25" stroke="rgba(255,236,236,0.32)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Curved graphite pencil arrow from Ref #2 ("a small memory"). */
export function CurvedArrow({ width = 78, color = "#544749", style }: { width?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.56)} viewBox="0 0 92 52" aria-hidden="true" style={{ display: "block", ...style }}>
      <path d="M12 10 C6 35, 24 46, 54 32 C66 26, 74 20, 82 16" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" />
      <path d="M68 13 L83 15.5 L74 28" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Torn-edge cream masking tape (Ref #2 top edge + diagonal across photo strip). */
export function MaskingTape({ width = 112, height = 28, style }: { width?: number; height?: number; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: "linear-gradient(135deg, rgba(235, 223, 198, 0.92), rgba(220, 205, 176, 0.84))",
        boxShadow: "0 2px 6px rgba(38, 18, 16, 0.16)",
        clipPath: "polygon(2% 0%, 98% 2%, 100% 24%, 97% 50%, 100% 78%, 97% 100%, 3% 98%, 0% 72%, 3% 45%, 0% 18%)",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}

/** Cute dark-chocolate cat silhouette peeking at the bottom-right of Ref #3's stamp frame! */
export function PeekingCat({ width = 62, style }: { width?: number; style?: CSSProperties }) {
  return (
    <svg width={width} height={Math.round(width * 0.65)} viewBox="0 0 96 62" aria-hidden="true" style={{ display: "block", ...style }}>
      {/* Lying cat body & curled tail */}
      <path
        d="M12 52 C10 38, 22 30, 38 30 L56 30 C64 20, 74 18, 82 26 C88 32, 89 44, 86 52 Z"
        fill="#4f1d20"
      />
      {/* Left & right pointy ears */}
      <path d="M52 28 L55 12 L65 22 Z" fill="#4f1d20" />
      <path d="M72 22 L81 11 L83 27 Z" fill="#4f1d20" />
      {/* Tail curving left */}
      <path d="M14 48 C4 48, 3 34, 14 34" fill="none" stroke="#4f1d20" strokeWidth="6" strokeLinecap="round" />
      {/* Big round cream eyes */}
      <circle cx="64" cy="31" r="4.3" fill="#faf5ee" />
      <circle cx="76" cy="31" r="4.3" fill="#faf5ee" />
      <circle cx="64.8" cy="31.3" r="2.2" fill="#260c0e" />
      <circle cx="76.8" cy="31.3" r="2.2" fill="#260c0e" />
      {/* Tiny nose */}
      <polygon points="69,36 72,36 70.5,38" fill="#f0b6bc" />
    </svg>
  );
}

/** Scalloped cream postage-stamp frame (Ref #3 bottom-left), tappable for paper lightbox. */
export function ScallopedStampFrame({
  children,
  caption,
  withCat = false,
  onOpen,
  openLabel,
  style,
}: {
  children: ReactNode;
  caption?: string | undefined;
  withCat?: boolean;
  onOpen?: (() => void) | undefined;
  openLabel?: string | undefined;
  style?: CSSProperties | undefined;
}) {
  const frameStyle: CSSProperties = {
    position: "relative",
    background: "#fbf7ef",
    padding: "11px 11px 13px",
    borderRadius: 2,
    boxShadow: "0 10px 26px rgba(20, 3, 6, 0.36)",
    border: "2px dotted rgba(120, 20, 28, 0.3)",
    ...style,
  };

  const inner = (
    <>
      <div style={{ overflow: "hidden", borderRadius: 1, background: "#ece3d6" }}>{children}</div>
      {caption && (
        <p
          style={{
            marginTop: 7,
            marginBottom: 0,
            textAlign: "center",
            fontFamily: "var(--ln-hand)",
            fontWeight: 600,
            fontSize: 21,
            lineHeight: 1.1,
            color: COLORS.inkSoft,
          }}
        >
          {caption}
        </p>
      )}
      {withCat && <PeekingCat width={64} style={{ position: "absolute", right: -10, bottom: -12, zIndex: 4 }} />}
    </>
  );

  if (onOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={openLabel || (caption ? `View stamp photo: ${caption}` : "View stamp photo closer")}
        className="ln-stamp-btn ln-focus-dark"
        style={{
          ...frameStyle,
          display: "block",
          width: "100%",
          textAlign: "left",
          cursor: "pointer",
          appearance: "none",
          WebkitTapHighlightColor: "transparent",
        }}
      >
        {inner}
      </button>
    );
  }

  return <div style={frameStyle}>{inner}</div>;
}

/** Tactile mini record player: sleeve + slide-out spinning vinyl with heart label, warm sheen & pivoting tonearm. */
export function VinylSleeve({
  coverUrl,
  size = 72,
  playing = false,
  onToggle,
}: {
  coverUrl: string;
  size?: number;
  playing?: boolean;
  onToggle?: (() => void) | undefined;
}) {
  const uid = useId().replace(/:/g, "");
  const sheenId = `ln-vinyl-sheen-${uid}`;
  const armGradId = `ln-tonearm-${uid}`;
  const discSize = Math.round(size * 0.94);
  const deckWidth = Math.round(size * 1.75);
  const deckHeight = size + 8;
  const sleeveTop = 4;
  const discLeft = Math.round(size * 0.53);
  const discTop = sleeveTop + Math.round((size - discSize) / 2);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? "Slide vinyl record back in and lift tonearm" : "Slide vinyl record out and drop tonearm to spin"}
      className="ln-vinyl-btn ln-focus-dark"
      style={{
        position: "relative",
        width: deckWidth,
        height: deckHeight,
        flexShrink: 0,
        padding: 0,
        border: "none",
        background: "none",
        cursor: onToggle ? "pointer" : "default",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      {/* Slide-out vinyl disc wrapper */}
      <div
        aria-hidden="true"
        className="ln-vinyl-disc"
        style={{
          position: "absolute",
          left: discLeft,
          top: discTop,
          width: discSize,
          height: discSize,
          transform: playing ? "translateX(14px)" : "translateX(0px)",
          transition: "transform 0.54s cubic-bezier(0.34, 1.38, 0.64, 1)",
          zIndex: 1,
        }}
      >
        <svg
          width={discSize}
          height={discSize}
          viewBox="0 0 80 80"
          className="ln-vinyl-spin"
          style={{
            display: "block",
            animationPlayState: playing ? "running" : "paused",
            filter: playing
              ? "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.62))"
              : "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.45))",
          }}
        >
          <defs>
            <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffe4b5" stopOpacity={playing ? "0.46" : "0.2"} />
              <stop offset="50%" stopColor="#f4a8b0" stopOpacity={playing ? "0.24" : "0.08"} />
              <stop offset="100%" stopColor="#ffe4b5" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="40" r="38" fill="#130f11" stroke="#302428" strokeWidth="1.4" />
          {/* Micro-grooves */}
          <circle cx="40" cy="40" r="33" fill="none" stroke="rgba(255,244,230,0.08)" strokeWidth="0.9" />
          <circle cx="40" cy="40" r="28" fill="none" stroke="rgba(255,244,230,0.11)" strokeWidth="0.9" />
          <circle cx="40" cy="40" r="23" fill="none" stroke="rgba(255,244,230,0.08)" strokeWidth="0.85" />
          <circle cx="40" cy="40" r="18" fill="none" stroke="rgba(255,244,230,0.1)" strokeWidth="0.85" />
          {/* Warm dual groove sheen arcs */}
          <path d="M14 21 A31 31 0 0 1 46 9" fill="none" stroke={`url(#${sheenId})`} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M66 59 A31 31 0 0 1 34 71" fill="none" stroke={`url(#${sheenId})`} strokeWidth="4.2" strokeLinecap="round" />
          {/* Crimson center label with tiny spinning heart */}
          <circle cx="40" cy="40" r="13.2" fill={COLORS.crimson} stroke="rgba(246, 222, 180, 0.45)" strokeWidth="1" />
          <path
            d="M40 46.2 C38.5 44.8, 33.4 40.9, 33.4 37.3 C33.4 35, 35.2 33.6, 37.2 34.1 C38.5 34.4, 39.4 35.4, 40 36.5 C40.6 35.4, 41.5 34.4, 42.8 34.1 C44.8 33.6, 46.6 35, 46.6 37.3 C46.6 40.9, 41.5 44.8, 40 46.2 Z"
            fill={COLORS.goldCream}
          />
          <circle cx="40" cy="40" r="2.2" fill="#2a070b" />
        </svg>
      </div>

      {/* Album sleeve */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: sleeveTop,
          zIndex: 2,
          width: size,
          height: size,
          borderRadius: 2,
          overflow: "hidden",
          background: "#26060b",
          border: "1px solid rgba(250, 244, 236, 0.32)",
          boxShadow: "5px 5px 14px rgba(0, 0, 0, 0.46)",
        }}
      >
        <img src={coverUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {/* Subtle vinyl sleeve spine crease */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(255,255,255,0.16) 0%, transparent 10%, transparent 92%, rgba(0,0,0,0.34) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Sleek pivoting metallic tonearm */}
      <svg
        width="48"
        height="68"
        viewBox="0 0 48 68"
        aria-hidden="true"
        style={{
          position: "absolute",
          right: -2,
          top: -2,
          zIndex: 4,
          pointerEvents: "none",
          overflow: "visible",
          filter: "drop-shadow(0 3px 4px rgba(10, 1, 3, 0.55))",
        }}
      >
        <defs>
          <linearGradient id={armGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9f948b" />
            <stop offset="45%" stopColor="#f6eee4" />
            <stop offset="100%" stopColor="#8a7e76" />
          </linearGradient>
        </defs>
        {/* Brushed metal tonearm mount & rest clip */}
        <circle cx="38" cy="10" r="6.5" fill="#2c1719" stroke="#d9cbbd" strokeWidth="1.2" />
        <circle cx="38" cy="10" r="3.4" fill={`url(#${armGradId})`} />
        <rect x="37" y="42" width="4.5" height="3.2" rx="1.2" fill="#8b7d75" opacity="0.7" />
        {/* Pivoting metallic arm swinging onto the grooves when playing */}
        <g
          className="ln-tonearm"
          style={{
            transformOrigin: "38px 10px",
            transform: playing ? "rotate(12deg)" : "rotate(-10deg)",
            transition: "transform 0.58s cubic-bezier(0.34, 1.32, 0.64, 1)",
          }}
        >
          {/* Rear counterweight */}
          <rect x="35.6" y="1" width="4.8" height="6" rx="1.4" fill="#c9bbb0" stroke="#473834" strokeWidth="0.6" />
          {/* Curved metallic arm shaft */}
          <path d="M38 10 L37.6 38 Q37.4 45 34 49" fill="none" stroke={`url(#${armGradId})`} strokeWidth="2.4" strokeLinecap="round" />
          {/* Cartridge headshell & ruby stylus dot */}
          <path d="M35.4 46.8 L30.6 54.6 L27.6 52.8 L32.2 45 Z" fill="#2b1216" stroke="#e9dccd" strokeWidth="0.8" />
          <circle cx="29.4" cy="54.2" r="1.4" fill={playing ? COLORS.goldCream : "#c6b7ad"} />
        </g>
      </svg>
    </button>
  );
}

/** Hand-drawn red heart circling the selected day on the calendar (Ref #3 & #5) with tactile ink-stamp bounce. */
export function HeartDateCircle({ color = COLORS.crimson }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 48 44"
      aria-hidden="true"
      className="ln-heart-stamp"
      style={{
        position: "absolute",
        inset: -5,
        width: "calc(100% + 10px)",
        height: "calc(100% + 10px)",
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <circle cx="24" cy="22" r="14" fill="none" stroke={color} strokeWidth="1.4" className="ln-ink-ring" style={{ opacity: 0 }} />
      <path
        d="M24 39 C15 33, 5 24, 6.5 14.5 C7.5 8.5, 13.5 6, 18.5 9.2 C21.2 10.9, 23 13.2, 24 15.2 C25.2 13, 27.2 10.6, 30 9 C35.2 6.2, 41 9, 41.5 15 C42.2 24.5, 32.5 33.5, 24 39 Z"
        fill="rgba(163, 13, 23, 0.1)"
        stroke={color}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ln-heart-draw"
      />
    </svg>
  );
}

/** Gold-cream lipstick kiss stamp from Ref #5's crimson calendar page. */
export function KissMark({ size = 40, color = COLORS.goldCream, style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={Math.round(size * 0.66)} viewBox="0 0 64 44" aria-hidden="true" style={{ display: "block", ...style }}>
      <path
        d="M6 21 C14 13, 22 8, 28 12 C30 13.5, 31 14, 32 14 C33 14, 34 13.5, 36 12 C42 8, 50 13, 58 21 C50 19.5, 42 18.5, 32 19.8 C22 18.5, 14 19.5, 6 21 Z"
        fill={color}
        opacity="0.88"
      />
      <path d="M10 24.5 C20 23.8, 44 23.8, 54 24.5 C48 33.5, 40 38, 32 38 C24 38, 16 33.5, 10 24.5 Z" fill={color} opacity="0.8" />
    </svg>
  );
}
