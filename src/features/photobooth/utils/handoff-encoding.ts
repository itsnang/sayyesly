/** Widest canvas (px) a handoff JPEG starts at; keeps wide prints compact. */
export const HANDOFF_BASE_WIDTH = 720;

export type HandoffAttempt = {
  /** Multiplier applied to the base handoff width. */
  readonly scale: number;
  /** JPEG quality in (0, 1]. */
  readonly quality: number;
};

/** Progressively smaller JPEG encodings, tried in order until one fits the byte budget. */
export const HANDOFF_ATTEMPTS: readonly HandoffAttempt[] = [
  { scale: 1, quality: 0.86 },
  { scale: 1, quality: 0.74 },
  { scale: 0.85, quality: 0.72 },
  { scale: 0.7, quality: 0.7 },
  { scale: 0.55, quality: 0.65 },
];

/** Computes the pixel size of the handoff canvas for a source strip at a retry scale. */
export function computeHandoffSize(
  srcWidth: number,
  srcHeight: number,
  scale: number,
): { readonly width: number; readonly height: number } {
  const width = Math.max(1, Math.round(Math.min(srcWidth, HANDOFF_BASE_WIDTH) * scale));
  const height = Math.max(1, Math.round((srcHeight * width) / srcWidth));
  return { width, height };
}

/**
 * Runs `encode` through each attempt until the data URL fits `maxLength`,
 * so a printed strip always stays under the booth-to-invite handoff cap.
 */
export function encodeWithinBudget(
  encode: (attempt: HandoffAttempt) => string,
  maxLength: number,
  attempts: readonly HandoffAttempt[] = HANDOFF_ATTEMPTS,
): string {
  for (const attempt of attempts) {
    const dataUrl = encode(attempt);
    if (dataUrl.length <= maxLength) return dataUrl;
  }
  throw new RangeError("Photostrip is too large to hand off to a date invite.");
}
