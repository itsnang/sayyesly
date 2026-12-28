"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const EDGE_PAD = 18;
const MIN_JUMP_DISTANCE = 104;

/**
 * Playful Valentine runaway "no" button: jumps immediately on dodge #1 to a
 * fresh spot safely inside the viewport (away from where it just sat), and
 * stays clamped inside the viewport on resize or rotation.
 */
export function useRunaway(onDodge: (count: number, from: DOMRect | null) => void) {
  const ref = useRef<HTMLButtonElement>(null);
  const [dodges, setDodges] = useState(0);
  const [loose, setLoose] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0 });

  const randomSpot = useCallback((avoid: DOMRect | null) => {
    const w = ref.current?.offsetWidth ?? 88;
    const h = ref.current?.offsetHeight ?? 48;
    const maxX = Math.max(window.innerWidth - w - EDGE_PAD, EDGE_PAD);
    const maxY = Math.max(window.innerHeight - h - EDGE_PAD, EDGE_PAD);
    const pick = () => ({
      left: EDGE_PAD + Math.random() * Math.max(maxX - EDGE_PAD, 0),
      top: EDGE_PAD + Math.random() * Math.max(maxY - EDGE_PAD, 0),
    });

    if (!avoid) return pick();
    let best = pick();
    for (let i = 0; i < 8; i++) {
      const candidate = pick();
      const dist = Math.hypot(candidate.left - avoid.left, candidate.top - avoid.top);
      if (dist >= MIN_JUMP_DISTANCE) return candidate;
      best = candidate;
    }
    return best;
  }, []);

  const dodge = useCallback(() => {
    const from = ref.current?.getBoundingClientRect() ?? null;
    const nextCount = dodges + 1;
    setDodges(nextCount);
    onDodge(nextCount, from);
    setPos(randomSpot(from));
    if (!loose) setLoose(true);
  }, [dodges, loose, onDodge, randomSpot]);

  useEffect(() => {
    if (!loose) return;
    const keepInside = () =>
      setPos((p) => {
        const w = ref.current?.offsetWidth ?? 88;
        const h = ref.current?.offsetHeight ?? 48;
        return {
          left: Math.min(Math.max(p.left, EDGE_PAD), Math.max(window.innerWidth - w - EDGE_PAD, EDGE_PAD)),
          top: Math.min(Math.max(p.top, EDGE_PAD), Math.max(window.innerHeight - h - EDGE_PAD, EDGE_PAD)),
        };
      });
    window.addEventListener("resize", keepInside);
    return () => window.removeEventListener("resize", keepInside);
  }, [loose]);

  const style = loose
    ? ({ position: "fixed", left: pos.left, top: pos.top } as const)
    : ({ position: "relative" } as const);

  return { ref, dodges, loose, dodge, style };
}
