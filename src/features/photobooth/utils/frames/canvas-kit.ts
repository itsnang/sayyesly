import type { FilmLookId } from "../../enums";
import type { FrameSpec, SlotRect, StripMeta } from "../../types";
import { applyFilmLookToImageData } from "../film-looks";
import { computeCoverCrop } from "../strip-layout";

/** Everything a bespoke frame renderer needs to paint one finished strip. */
export type FrameRenderInput = {
  readonly ctx: CanvasRenderingContext2D;
  readonly spec: FrameSpec;
  readonly images: readonly HTMLImageElement[];
  readonly filmLookId: FilmLookId;
  readonly meta: StripMeta;
  readonly now: Date;
};

export type FrameRenderer = (input: FrameRenderInput) => void;

export const MONO_FONT = '"Courier Prime", "Courier New", ui-monospace, monospace';
export const HAND_FONT = '"Caveat", "Architects Daughter", cursive';
export const SANS_FONT = '"Instrument Sans", ui-sans-serif, system-ui, sans-serif';

/** Font faces the renderers use, requested up front so canvas text never falls back mid-print. */
export const STRIP_FONT_FACES: readonly string[] = [
  `600 32px ${HAND_FONT}`,
  `700 32px ${HAND_FONT}`,
  `400 16px ${MONO_FONT}`,
  `700 16px ${MONO_FONT}`,
  `500 16px ${SANS_FONT}`,
  `700 16px ${SANS_FONT}`,
];

/** Small deterministic PRNG (mulberry32) so hand-drawn wobble is identical on every export. */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load captured photo."));
    img.src = dataUrl;
  });
}

/** Traces a rounded rectangle path (does not fill or stroke). */
export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/**
 * Cover-crops a photo into its slot and bakes the film look into the pixels
 * (not `ctx.filter`, which is unreliable on iOS Safari) so CSS preview and PNG match.
 */
export function drawCroppedFilteredPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  slot: SlotRect,
  filmLookId: FilmLookId,
  cornerRadius = 0,
): void {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const crop = computeCoverCrop(srcW, srcH, slot.width, slot.height);

  const slotCanvas = document.createElement("canvas");
  slotCanvas.width = slot.width;
  slotCanvas.height = slot.height;
  const slotCtx = slotCanvas.getContext("2d");
  if (!slotCtx) return;

  slotCtx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, slot.width, slot.height);
  const pixels = slotCtx.getImageData(0, 0, slot.width, slot.height);
  applyFilmLookToImageData(pixels, filmLookId);
  slotCtx.putImageData(pixels, 0, 0);

  ctx.save();
  if (cornerRadius > 0) {
    roundedRectPath(ctx, slot.x, slot.y, slot.width, slot.height, cornerRadius);
    ctx.clip();
  }
  ctx.drawImage(slotCanvas, slot.x, slot.y, slot.width, slot.height);
  ctx.restore();
}

/** Draws every slot's photo in order, skipping any missing image. */
export function drawAllPhotos(input: FrameRenderInput, cornerRadius = 0): void {
  const { ctx, spec, images, filmLookId } = input;
  for (let i = 0; i < spec.slots.length; i += 1) {
    const slot = spec.slots[i];
    const img = images[i];
    if (!slot || !img) continue;
    drawCroppedFilteredPhoto(ctx, img, slot, filmLookId, cornerRadius);
  }
}

/** Returns the largest font size (≤ startSize, ≥ minSize) at which `text` fits `maxWidth`. */
export function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  makeFont: (size: number) => string,
): number {
  let size = startSize;
  ctx.save();
  while (size > minSize) {
    ctx.font = makeFont(size);
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.restore();
  return Math.max(minSize, size);
}

/** Draws centered/left/right text, shrinking the font so it never exceeds `maxWidth`. */
export function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  startSize: number,
  minSize: number,
  makeFont: (size: number) => string,
): void {
  if (!text) return;
  const size = fitFontSize(ctx, text, maxWidth, startSize, minSize, makeFont);
  ctx.save();
  ctx.font = makeFont(size);
  ctx.fillText(text, x, y, maxWidth);
  ctx.restore();
}

/** Sets canvas letter spacing where supported (older Safari quietly ignores it). */
export function setLetterSpacing(ctx: CanvasRenderingContext2D, px: number): void {
  ctx.letterSpacing = `${px}px`;
}

/** Tiny tasteful `sayyesly` studio imprint centered at (cx, y). */
export function drawStudioImprint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  color: string,
  size = 16,
  font: string = SANS_FONT,
): void {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px ${font}`;
  setLetterSpacing(ctx, 1.4);
  ctx.fillText("sayyesly", cx, y);
  ctx.restore();
}

/** Draws a hand-inked heart centered at (cx, cy). */
export function drawInkHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  ink: string,
  fill?: string,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.42);
  ctx.bezierCurveTo(cx - size * 0.95, cy - size * 0.05, cx - size * 0.5, cy - size * 0.78, cx, cy - size * 0.3);
  ctx.bezierCurveTo(cx + size * 0.5, cy - size * 0.78, cx + size * 0.95, cy - size * 0.05, cx, cy + size * 0.42);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}
