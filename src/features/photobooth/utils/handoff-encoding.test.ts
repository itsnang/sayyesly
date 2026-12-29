import { describe, expect, test } from "bun:test";
import { BOOTH_HANDOFF_MAX_DATA_URL_BYTES } from "@/lib/booth-handoff";
import {
  HANDOFF_ATTEMPTS,
  HANDOFF_BASE_WIDTH,
  computeHandoffSize,
  encodeWithinBudget,
} from "./handoff-encoding";

describe("computeHandoffSize", () => {
  test("keeps narrow strips at native size and shrinks wide prints to the base width", () => {
    expect(computeHandoffSize(720, 1780, 1)).toEqual({ width: 720, height: 1780 });
    expect(computeHandoffSize(1200, 1560, 1)).toEqual({ width: HANDOFF_BASE_WIDTH, height: 936 });
  });

  test("applies the retry scale while preserving aspect ratio", () => {
    const size = computeHandoffSize(720, 2140, 0.5);
    expect(size.width).toBe(360);
    expect(size.height).toBe(1070);
  });

  test("never returns a zero-sized canvas", () => {
    const size = computeHandoffSize(1, 1, 0.01);
    expect(size.width).toBeGreaterThanOrEqual(1);
    expect(size.height).toBeGreaterThanOrEqual(1);
  });
});

describe("encodeWithinBudget", () => {
  test("returns the first attempt that fits under the handoff budget", () => {
    const calls: number[] = [];
    const result = encodeWithinBudget(
      (attempt) => {
        calls.push(attempt.quality);
        return "x".repeat(Math.round(attempt.quality * attempt.scale * 2_000_000));
      },
      BOOTH_HANDOFF_MAX_DATA_URL_BYTES,
    );
    expect(result.length).toBeLessThanOrEqual(BOOTH_HANDOFF_MAX_DATA_URL_BYTES);
    expect(calls.length).toBeGreaterThan(1);
    expect(calls.length).toBeLessThan(HANDOFF_ATTEMPTS.length + 1);
  });

  test("stops on the first attempt when it already fits", () => {
    let count = 0;
    encodeWithinBudget(() => {
      count += 1;
      return "tiny";
    }, 100);
    expect(count).toBe(1);
  });

  test("throws when no attempt fits", () => {
    expect(() => encodeWithinBudget(() => "x".repeat(200), 100)).toThrow(RangeError);
  });

  test("attempts only ever get smaller", () => {
    for (let i = 1; i < HANDOFF_ATTEMPTS.length; i += 1) {
      const prev = HANDOFF_ATTEMPTS[i - 1];
      const next = HANDOFF_ATTEMPTS[i];
      if (!prev || !next) throw new Error("missing attempt");
      expect(next.scale * next.quality).toBeLessThan(prev.scale * prev.quality);
    }
  });
});
