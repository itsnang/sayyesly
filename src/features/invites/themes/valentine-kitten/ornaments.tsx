"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COLORS } from "./palette";

type PaperHeartSpec = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  rotate: number;
  color: string;
  outlined?: boolean;
};

const PAPER_HEARTS: readonly PaperHeartSpec[] = [
  { left: 7, size: 15, duration: 15, delay: -2, opacity: 0.34, drift: 14, rotate: -14, color: COLORS.rose },
  { left: 17, size: 12, duration: 18, delay: -9, opacity: 0.28, drift: -12, rotate: 16, color: COLORS.accent, outlined: true },
  { left: 28, size: 16, duration: 14, delay: -5, opacity: 0.3, drift: 11, rotate: -8, color: COLORS.roseLight },
  { left: 41, size: 11, duration: 19, delay: -12, opacity: 0.26, drift: -14, rotate: 18, color: COLORS.accent },
  { left: 55, size: 14, duration: 16, delay: -3, opacity: 0.28, drift: 13, rotate: -16, color: COLORS.rose, outlined: true },
  { left: 68, size: 17, duration: 14.5, delay: -8, opacity: 0.32, drift: -11, rotate: 10, color: COLORS.roseLight },
  { left: 79, size: 13, duration: 17, delay: -1, opacity: 0.3, drift: 12, rotate: -12, color: COLORS.accent },
  { left: 90, size: 15, duration: 15.5, delay: -6.5, opacity: 0.3, drift: -13, rotate: 14, color: COLORS.rose },
  { left: 22, size: 10, duration: 20, delay: -14, opacity: 0.24, drift: 9, rotate: -20, color: COLORS.accent, outlined: true },
  { left: 84, size: 11, duration: 18.5, delay: -10.5, opacity: 0.26, drift: -10, rotate: 22, color: COLORS.rose },
];

/** Delicate rose & crimson cutout paper hearts drifting gently in the background; hidden under reduced motion. */
export function FloatingHearts() {
  return (
    <div className="vk-ambient-hearts" aria-hidden="true">
      {PAPER_HEARTS.map((h, i) => (
        <svg
          key={i}
          width={h.size}
          height={h.size}
          viewBox="0 0 28 28"
          className="vk-paper-heart"
          style={
            {
              left: `${h.left}%`,
              opacity: h.opacity,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              "--vk-drift": `${h.drift}px`,
              "--vk-rot": `${h.rotate}deg`,
            } as CSSProperties
          }
        >
          <path
            d="M14 24.2 C10.4 20.9, 4 15.6, 4.4 9.8 C4.7 6.1, 7.8 4.2, 10.8 5.4 C12.4 6.1, 13.4 7.5, 14 9 C14.6 7.5, 15.6 6.1, 17.2 5.4 C20.2 4.2, 23.3 6.1, 23.6 9.8 C24 15.6, 17.6 20.9, 14 24.2 Z"
            fill={h.outlined ? "none" : h.color}
            stroke={h.color}
            strokeWidth={h.outlined ? "1.9" : "0.6"}
            strokeLinejoin="round"
          />
          {!h.outlined && (
            <path d="M14 9 L14 23.2" stroke="rgba(255, 255, 255, 0.26)" strokeWidth="1" strokeLinecap="round" />
          )}
        </svg>
      ))}
    </div>
  );
}

/** SVG displacement filter that gives hand-drawn borders and underlines their organic ink wobble. */
export function WobbleFilter() {
  return (
    <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
      <defs>
        <filter id="vk-wobble">
          <feTurbulence type="fractalNoise" baseFrequency="0.015 0.024" numOctaves={2} seed={14} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={2.6} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** Hand-drawn crimson Cupid squiggle underline with a subtle feathered tip tucked under *emphasised* words. */
export function CupidSquiggle({ bottom = -13, height = 14 }: { bottom?: number; height?: number }) {
  return (
    <svg
      viewBox="0 0 128 18"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-4%",
        bottom,
        width: "108%",
        height,
        filter: "url(#vk-wobble)",
        pointerEvents: "none",
      }}
    >
      <path
        d="M3 10 C32 16, 62 4, 94 10 C106 12, 114 10, 121 7"
        fill="none"
        stroke={COLORS.accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M115 4 L123 7 L117 12"
        fill="none"
        stroke={COLORS.accent}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Hand-drawn wobbly ink border laid over buttons and cards. */
export function WobblyBorder({
  color = COLORS.line,
  radius = 12,
  shadow = "3px 4px 0 rgba(154, 39, 65, 0.16)",
}: {
  color?: string;
  radius?: number;
  shadow?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        border: `2.2px solid ${color}`,
        borderRadius: radius,
        filter: "url(#vk-wobble)",
        boxShadow: shadow,
      }}
    />
  );
}

/** Translucent pink/cream torn-edge washi tape for pinning Polaroid plan photos to the postcard. */
export function TapeStrip({
  width = 76,
  height = 20,
  color = "rgba(248, 198, 212, 0.72)",
  style,
}: {
  width?: number;
  height?: number;
  color?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: color,
        boxShadow: "0 1px 4px rgba(90, 24, 42, 0.12)",
        clipPath: "polygon(3% 0%, 97% 2%, 100% 28%, 97% 54%, 100% 82%, 96% 100%, 4% 98%, 0% 72%, 3% 44%, 0% 18%)",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}

/** Animated hand-drawn red heart circling the selected calendar date with tactile ink-stamp bounce. */
export function HeartDateCircle({ color = COLORS.accent }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 48 44"
      aria-hidden="true"
      className="vk-heart-stamp"
      style={{
        position: "absolute",
        inset: -5,
        width: "calc(100% + 10px)",
        height: "calc(100% + 10px)",
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <circle cx="24" cy="22" r="14" fill="none" stroke={color} strokeWidth="1.4" className="vk-ink-ring" style={{ opacity: 0 }} />
      <path
        d="M24 39 C15 33, 5 24, 6.5 14.5 C7.5 8.5, 13.5 6, 18.5 9.2 C21.2 10.9, 23 13.2, 24 15.2 C25.2 13, 27.2 10.6, 30 9 C35.2 6.2, 41 9, 41.5 15 C42.2 24.5, 32.5 33.5, 24 39 Z"
        fill="rgba(201, 37, 68, 0.11)"
        stroke={color}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="vk-heart-draw"
      />
    </svg>
  );
}

/** Hand-drawn tactile pill button for time slots & suggested times (supports disabled past times). */
export function PillButton({
  selected,
  disabled = false,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onClick={onClick}
      aria-pressed={selected}
      className={disabled ? undefined : "vk-pill-btn"}
      style={{
        fontFamily: "var(--vk-marker)",
        cursor: disabled ? "not-allowed" : "pointer",
        background: selected ? COLORS.accent : COLORS.postcard,
        border: "none",
        padding: "9px 17px",
        fontSize: 15,
        color: disabled ? COLORS.inkFaint : selected ? "#fff" : COLORS.ink,
        textDecoration: disabled ? "line-through" : undefined,
        opacity: disabled ? 0.48 : 1,
        position: "relative",
        borderRadius: 11,
        transition: "transform 0.14s cubic-bezier(.2,.9,.3,1.3), background-color 0.14s ease",
      }}
    >
      <WobblyBorder
        color={disabled ? COLORS.inkFaint : selected ? COLORS.accent : COLORS.line}
        shadow={disabled ? "none" : selected ? "2px 3px 0 rgba(152, 22, 48, 0.22)" : "2px 3px 0 rgba(154, 39, 65, 0.13)"}
      />
      {children}
    </button>
  );
}

type ConfettiPiece = {
  id: number;
  mark: string;
  color: string;
  left: string;
  fontSize: number;
  rot: number;
  dur: number;
  delay: number;
  drift: number;
};

const CONFETTI_MARKS = ["♥", "♡", "♥", "✦", "❥"];
const CONFETTI_COLORS = [COLORS.accent, COLORS.rose, COLORS.accentDeep, COLORS.gold, COLORS.roseLight];
let confettiId = 0;

/** Joyful Valentine heart-confetti shower triggered when the Recipient says Yes or confirms their date. */
export function useHeartConfetti() {
  const [items, setItems] = useState<ConfettiPiece[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const celebrate = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const batch: ConfettiPiece[] = Array.from({ length: 22 }, () => ({
      id: ++confettiId,
      mark: CONFETTI_MARKS[Math.floor(Math.random() * CONFETTI_MARKS.length)] ?? "♥",
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] ?? COLORS.accent,
      left: `${4 + Math.random() * 92}vw`,
      fontSize: 15 + Math.random() * 13,
      rot: Math.random() * 240 - 120,
      dur: 2.9 + Math.random() * 1.9,
      delay: Math.random() * 0.75,
      drift: Math.random() * 70 - 35,
    }));
    setItems((prev) => [...prev, ...batch]);
    timers.current.push(
      setTimeout(() => setItems((prev) => prev.filter((item) => !batch.some((b) => b.id === item.id))), 5800),
    );
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const layer = (
    <>
      {items.map((item) => (
        <div
          key={item.id}
          aria-hidden="true"
          style={
            {
              position: "fixed",
              top: -32,
              left: item.left,
              fontSize: item.fontSize,
              color: item.color,
              fontFamily: "var(--vk-hand)",
              zIndex: 45,
              opacity: 0.9,
              pointerEvents: "none",
              animation: `vk-confetti-drop ${item.dur.toFixed(2)}s cubic-bezier(.25,.46,.45,.94) ${item.delay.toFixed(2)}s forwards`,
              "--vk-rot": `${item.rot}deg`,
              "--vk-cdrift": `${item.drift.toFixed(0)}px`,
            } as CSSProperties
          }
        >
          {item.mark}
        </div>
      ))}
    </>
  );

  return { celebrate, layer };
}

/** Shared keyframes and reduced-motion rules for every Valentine Kitten screen. */
export function ValentineKeyframes() {
  return (
    <style>{`
      .vk-ambient-hearts {
        position: fixed;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        z-index: 1;
      }
      .vk-paper-heart {
        position: absolute;
        bottom: -24px;
        animation: vk-drift-up linear infinite;
        will-change: transform;
      }
      @keyframes vk-drift-up {
        0%   { transform: translate3d(0, 12px, 0) rotate(var(--vk-rot, 0deg)); }
        50%  { transform: translate3d(var(--vk-drift, 12px), -54vh, 0) rotate(calc(var(--vk-rot, 0deg) * -1)); }
        100% { transform: translate3d(0, -112vh, 0) rotate(var(--vk-rot, 0deg)); }
      }
      @keyframes vk-float {
        0%, 100% { transform: translateY(0px) rotate(-0.4deg); }
        50%      { transform: translateY(-7px) rotate(0.5deg); }
      }
      @keyframes vk-wing-idle {
        0%, 100% { transform: rotate(0deg) scale(1); }
        50%      { transform: rotate(-4deg) scale(1.03); }
      }
      @keyframes vk-wing-idle-r {
        0%, 100% { transform: rotate(0deg) scale(1); }
        50%      { transform: rotate(4deg) scale(1.03); }
      }
      @keyframes vk-wing-bob {
        0%, 100% { transform: rotate(-2deg); }
        25%      { transform: rotate(-13deg) translateY(-3px); }
        50%      { transform: rotate(4deg); }
        75%      { transform: rotate(-10deg) translateY(-2px); }
      }
      @keyframes vk-wing-bob-r {
        0%, 100% { transform: rotate(2deg); }
        25%      { transform: rotate(13deg) translateY(-3px); }
        50%      { transform: rotate(-4deg); }
        75%      { transform: rotate(10deg) translateY(-2px); }
      }
      @keyframes vk-arrow-hover {
        0%, 100% { transform: translate(0, 0) rotate(-18deg); }
        50%      { transform: translate(4px, -6px) rotate(-14deg); }
      }
      @keyframes vk-lean {
        to { transform: translateY(-6px) scale(1.05) rotate(1.8deg); }
      }
      @keyframes vk-shake {
        0%, 100% { transform: none; }
        20% { transform: translateX(-8px) rotate(-4deg); }
        40% { transform: translateX(7px) rotate(3deg); }
        60% { transform: translateX(-5px) rotate(-2deg); }
        80% { transform: translateX(3px); }
      }
      @keyframes vk-droop {
        to { transform: translateY(6px) rotate(-4deg) scale(0.97); }
      }
      @keyframes vk-hop {
        0%, 100% { transform: none; }
        28% { transform: translateY(-28px) scale(1.06) rotate(-3deg); }
        54% { transform: translateY(0) scale(1.06, 0.94); }
        74% { transform: translateY(-10px) rotate(2.4deg); }
      }
      @keyframes vk-wave {
        0%, 100% { transform: rotate(-3deg); }
        50% { transform: rotate(3.4deg); }
      }
      @keyframes vk-settle {
        from { opacity: 0; transform: translateY(14px) rotate(-0.35deg); }
        to { opacity: 1; transform: none; }
      }
      @keyframes vk-pop {
        from { opacity: 0; transform: scale(0) rotate(-22deg); }
        to { opacity: 1; transform: scale(1) rotate(-6deg); }
      }
      @keyframes vk-confetti-drop {
        0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0.95; }
        82% { opacity: 0.9; }
        100% { transform: translate3d(var(--vk-cdrift, 0px), 114vh, 0) rotate(var(--vk-rot, 160deg)); opacity: 0; }
      }
      @keyframes vk-heart-rise {
        0% { transform: translateY(0) scale(0.55); opacity: 0; }
        18% { opacity: 0.95; }
        100% { transform: translateY(-128px) scale(1.1) rotate(12deg); opacity: 0; }
      }
      @keyframes vk-twinkle {
        0%, 100% { opacity: 0.28; transform: scale(0.84); }
        50% { opacity: 1; transform: scale(1.15) rotate(14deg); }
      }
      @keyframes vk-paw-fade {
        0% { opacity: 0; transform: scale(0.55); }
        18% { opacity: 0.9; transform: scale(1.04); }
        100% { opacity: 0; transform: translateY(-6px) scale(0.95); }
      }
      @keyframes vk-heart-draw {
        from { stroke-dasharray: 140; stroke-dashoffset: 140; }
        to   { stroke-dasharray: 140; stroke-dashoffset: 0; }
      }
      @keyframes vk-heart-stamp {
        0%   { transform: scale(1.26) rotate(-7deg); opacity: 0.6; }
        52%  { transform: scale(0.93) rotate(2deg); opacity: 1; }
        100% { transform: scale(1) rotate(0deg); opacity: 1; }
      }
      @keyframes vk-ink-ring {
        0%   { transform: scale(0.76); opacity: 0.5; }
        100% { transform: scale(1.38); opacity: 0; }
      }
      .vk-heart-draw { animation: vk-heart-draw 0.38s ease-out both; }
      .vk-heart-stamp { animation: vk-heart-stamp 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both; transform-origin: center; }
      .vk-ink-ring { animation: vk-ink-ring 0.42s ease-out both; transform-origin: 24px 22px; }
      .vk-pill-btn:hover { transform: translateY(-1.5px); }
      .vk-pill-btn:active { transform: translateY(1px) scale(0.98); }
      .vk-day-btn { transition: background-color 0.14s ease, transform 0.12s ease; }
      .vk-day-btn:hover { background-color: rgba(201, 37, 68, 0.06) !important; }
      .vk-day-btn:active { transform: scale(0.92); }
      .vk-hint-touch { display: none; }
      @media (hover: none) {
        .vk-hint-hover { display: none; }
        .vk-hint-touch { display: inline; }
      }
      @media (prefers-reduced-motion: reduce) {
        .vk-ambient-hearts { display: none !important; }
        .valentine-kitten *, .valentine-kitten *::before, .valentine-kitten *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
      @media (max-width: 860px) {
        .vk-margin-note { display: none !important; }
      }
    `}</style>
  );
}
