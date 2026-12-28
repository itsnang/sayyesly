"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COLORS } from "./palette";

type Flake = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
};

const SNOWFLAKES: readonly Flake[] = [
  { left: 6, size: 5, duration: 13, delay: -2, opacity: 0.65, drift: 12 },
  { left: 16, size: 4, duration: 16, delay: -8, opacity: 0.5, drift: -10 },
  { left: 26, size: 6, duration: 12, delay: -4, opacity: 0.6, drift: 14 },
  { left: 37, size: 4, duration: 15, delay: -10, opacity: 0.45, drift: -12 },
  { left: 48, size: 5, duration: 13.5, delay: -1, opacity: 0.55, drift: 10 },
  { left: 59, size: 6, duration: 11.8, delay: -6, opacity: 0.6, drift: -13 },
  { left: 70, size: 4, duration: 15.2, delay: -3, opacity: 0.48, drift: 12 },
  { left: 81, size: 5, duration: 12.6, delay: -9, opacity: 0.55, drift: -11 },
  { left: 91, size: 6, duration: 12.2, delay: -5, opacity: 0.55, drift: 13 },
  { left: 19, size: 3, duration: 17, delay: -11, opacity: 0.42, drift: -8 },
  { left: 52, size: 3, duration: 16.5, delay: -7.5, opacity: 0.42, drift: 9 },
  { left: 84, size: 3, duration: 17.2, delay: -4.2, opacity: 0.42, drift: -9 },
];

/** Gentle ambient snowfall; completely hidden under prefers-reduced-motion. */
export function Snowfall() {
  return (
    <div className="xcat-snow" aria-hidden="true">
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="xcat-flake"
          style={
            {
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              "--xcat-drift": `${flake.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** SVG displacement filter that gives hand-drawn borders and underlines their organic paper wobble. */
export function WobbleFilter() {
  return (
    <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
      <defs>
        <filter id="xcat-wobble">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.022" numOctaves={2} seed={11} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={2.8} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** Hand-drawn holly-crimson wobbly underline tucked under *emphasised* words. */
export function HollySquiggle({ bottom = -14, height = 14 }: { bottom?: number; height?: number }) {
  return (
    <svg
      viewBox="0 0 120 16"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ position: "absolute", left: "-4%", bottom, width: "108%", height, filter: "url(#xcat-wobble)", pointerEvents: "none" }}
    >
      <path
        d="M3 9 C30 15 60 3 90 9 C103 12 112 10 117 7"
        fill="none"
        stroke={COLORS.accent}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hand-drawn wobbly outline laid over buttons and cards (same craft as kitten-soft). */
export function WobblyBorder({
  color = COLORS.line,
  radius = 11,
  shadow = "3px 4px 0 rgba(34, 56, 44, 0.14)",
}: {
  color?: string;
  radius?: number;
  shadow?: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        border: `2.3px solid ${color}`,
        borderRadius: radius,
        filter: "url(#xcat-wobble)",
        boxShadow: shadow,
      }}
    />
  );
}

export function PillButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      style={{
        fontFamily: "var(--marker)",
        cursor: "pointer",
        background: selected ? COLORS.accent : COLORS.paper,
        border: "none",
        padding: "9px 17px",
        fontSize: 15,
        color: selected ? "#fff" : COLORS.ink,
        position: "relative",
        borderRadius: 11,
        transition: "transform 0.14s cubic-bezier(.2,.9,.3,1.3)",
      }}
    >
      <WobblyBorder color={selected ? COLORS.accent : COLORS.line} />
      {children}
    </button>
  );
}

type Confetti = {
  id: number;
  mark: string;
  color: string;
  left: string;
  fontSize: number;
  rot: number;
  dur: number;
  delay: number;
};

const MARKS = ["❄", "♥", "✦", "❄"];
const RAIN_COLORS = [COLORS.accent, COLORS.accent2, COLORS.gold];
let rainId = 0;

/** Light celebratory shower of snowflakes, hearts, and stars when the Recipient says Yes. */
export function useHolidayRain() {
  const [items, setItems] = useState<Confetti[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const celebrate = useCallback(() => {
    const batch: Confetti[] = Array.from({ length: 16 }, () => ({
      id: ++rainId,
      mark: MARKS[Math.floor(Math.random() * MARKS.length)] ?? "❄",
      color: RAIN_COLORS[Math.floor(Math.random() * RAIN_COLORS.length)] ?? COLORS.accent,
      left: `${Math.random() * 100}vw`,
      fontSize: 14 + Math.random() * 11,
      rot: Math.random() * 220 - 110,
      dur: 3.4 + Math.random() * 2,
      delay: Math.random() * 1.1,
    }));
    setItems((prev) => [...prev, ...batch]);
    timers.current.push(
      setTimeout(() => setItems((prev) => prev.filter((item) => !batch.some((b) => b.id === item.id))), 6800),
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
              top: -30,
              left: item.left,
              fontSize: item.fontSize,
              color: item.color,
              fontFamily: "var(--hand)",
              zIndex: 45,
              opacity: 0.82,
              pointerEvents: "none",
              animation: `xcat-drop ${item.dur.toFixed(2)}s linear ${item.delay.toFixed(2)}s forwards`,
              "--rot": `${item.rot}deg`,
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

/** Shared keyframes and reduced-motion rules for every Christmas Cat screen. */
export function StationeryKeyframes() {
  return (
    <style>{`
      .xcat-snow {
        position: fixed;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        z-index: 1;
      }
      .xcat-flake {
        position: absolute;
        top: -12px;
        border-radius: 50%;
        background: radial-gradient(circle, #ffffff 35%, rgba(164, 188, 202, 0.55) 100%);
        animation: xcat-fall linear infinite;
        will-change: transform;
      }
      @keyframes xcat-fall {
        0%   { transform: translate3d(0, -10px, 0); }
        50%  { transform: translate3d(var(--xcat-drift, 10px), 52vh, 0); }
        100% { transform: translate3d(0, 106vh, 0); }
      }
      @keyframes xcat-float {
        0%, 100% { transform: translateY(0px) rotate(-0.4deg); }
        50%      { transform: translateY(-8px) rotate(0.4deg); }
      }
      @keyframes xcat-lean {
        to { transform: translateY(-6px) scale(1.05) rotate(2deg); }
      }
      @keyframes xcat-shake {
        0%, 100% { transform: none; }
        20% { transform: translateX(-8px) rotate(-4deg); }
        40% { transform: translateX(7px) rotate(3deg); }
        60% { transform: translateX(-5px) rotate(-2deg); }
        80% { transform: translateX(3px); }
      }
      @keyframes xcat-droop {
        to { transform: translateY(7px) rotate(-4.5deg) scale(0.97); }
      }
      @keyframes xcat-hop {
        0%, 100% { transform: none; }
        30% { transform: translateY(-30px) scale(1.06) rotate(-3.5deg); }
        55% { transform: translateY(0) scale(1.07, 0.93); }
        75% { transform: translateY(-11px) rotate(2.5deg); }
      }
      @keyframes xcat-wave {
        0%, 100% { transform: rotate(-3deg); }
        50% { transform: rotate(3.5deg); }
      }
      @keyframes xcat-settle {
        from { opacity: 0; transform: translateY(14px) rotate(-0.4deg); }
        to { opacity: 1; transform: none; }
      }
      @keyframes xcat-pop {
        from { opacity: 0; transform: scale(0) rotate(-24deg); }
        to { opacity: 1; transform: scale(1) rotate(-6deg); }
      }
      @keyframes xcat-drop {
        to { transform: translateY(116vh) rotate(var(--rot, 180deg)); }
      }
      @keyframes xcat-heart-rise {
        0% { transform: translateY(0) scale(0.6); opacity: 0; }
        16% { opacity: 0.95; }
        100% { transform: translateY(-130px) scale(1.08) rotate(12deg); opacity: 0; }
      }
      @keyframes xcat-twinkle {
        0%, 100% { opacity: 0.25; transform: scale(0.8); }
        50% { opacity: 1; transform: scale(1.15) rotate(18deg); }
      }
      @keyframes xcat-paw-fade {
        0% { opacity: 0; transform: scale(0.6); }
        20% { opacity: 1; transform: none; }
        100% { opacity: 0; }
      }
      .xcat-hint-touch { display: none; }
      @media (hover: none) {
        .xcat-hint-hover { display: none; }
        .xcat-hint-touch { display: inline; }
      }
      @media (prefers-reduced-motion: reduce) {
        .xcat-snow { display: none !important; }
        .christmas-cat *, .christmas-cat *::before, .christmas-cat *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
      @media (max-width: 860px) {
        .xcat-margin-note { display: none !important; }
      }
    `}</style>
  );
}
