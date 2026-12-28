"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const EDGE_PAD = 18;
const MIN_JUMP_PX = 90;

/**
 * The runaway "No": jumps to a fresh on-screen spot starting on Dodge #1,
 * staying far enough from its previous position to visibly dodge a tap, and a
 * resize or rotation never strands it off screen. `onDodge` hears where it was
 * just before it ran.
 */
export function useRunaway(onDodge: (count: number, from: DOMRect | null) => void) {
  const ref = useRef<HTMLButtonElement>(null);
  const [dodges, setDodges] = useState(0);
  const [loose, setLoose] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0 });

  const randomSpot = useCallback((from: DOMRect | null) => {
    const w = ref.current?.offsetWidth ?? 80;
    const h = ref.current?.offsetHeight ?? 50;
    const maxX = Math.max(window.innerWidth - w - EDGE_PAD, EDGE_PAD);
    const maxY = Math.max(window.innerHeight - h - EDGE_PAD, EDGE_PAD);
    const spanX = Math.max(maxX - EDGE_PAD, 0);
    const spanY = Math.max(maxY - EDGE_PAD, 0);

    let best = { left: EDGE_PAD, top: EDGE_PAD };
    let bestDist = -1;
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = {
        left: EDGE_PAD + Math.random() * spanX,
        top: EDGE_PAD + Math.random() * spanY,
      };
      if (!from) return candidate;
      const dist = Math.hypot(candidate.left - from.left, candidate.top - from.top);
      if (dist >= MIN_JUMP_PX) return candidate;
      if (dist > bestDist) {
        best = candidate;
        bestDist = dist;
      }
    }
    return best;
  }, []);

  const dodge = useCallback(() => {
    const n = dodges + 1;
    const from = ref.current?.getBoundingClientRect() ?? null;
    setDodges(n);
    onDodge(n, from);
    setLoose(true);
    setPos(randomSpot(from));
  }, [dodges, onDodge, randomSpot]);

  useEffect(() => {
    if (!loose) return;
    const keepInside = () =>
      setPos((p) => {
        const w = ref.current?.offsetWidth ?? 80;
        const h = ref.current?.offsetHeight ?? 50;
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
