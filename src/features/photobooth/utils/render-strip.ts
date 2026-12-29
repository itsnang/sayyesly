"use client";

import { FilmLookId, FrameId, StripSaveOutcome } from "../enums";
import type { CapturedShot, FrameSpec, SlotRect, StripMeta } from "../types";
import { applyFilmLookToImageData } from "./film-looks";
import { computeCoverCrop, formatStripTimestamp, getFrameSpec, sanitizeStripMeta } from "./strip-layout";

export type RenderStripOptions = {
  readonly frameId: FrameId;
  readonly filmLookId: FilmLookId;
  readonly shots: readonly (CapturedShot | null)[];
  readonly meta?: Partial<StripMeta>;
  readonly now?: Date;
};

const MONO_FONT = '"Courier Prime", "Courier New", ui-monospace, monospace';
const HAND_FONT = '"Caveat", "Architects Daughter", cursive';
const SANS_FONT = '"Instrument Sans", ui-sans-serif, system-ui, sans-serif';

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load captured photo."));
    img.src = dataUrl;
  });
}

function drawCroppedFilteredPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  slot: SlotRect,
  filmLookId: FilmLookId,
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

  ctx.drawImage(slotCanvas, slot.x, slot.y, slot.width, slot.height);
}

/** Draws subtle serrated thermal-receipt paper edges along top and bottom. */
function drawThermalPaperBase(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const toothW = 20;
  const toothH = 10;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, toothH);
  for (let x = 0; x < width; x += toothW) {
    ctx.lineTo(x + toothW / 2, 0);
    ctx.lineTo(Math.min(width, x + toothW), toothH);
  }
  ctx.lineTo(width, height - toothH);
  for (let x = width; x > 0; x -= toothW) {
    ctx.lineTo(x - toothW / 2, height);
    ctx.lineTo(Math.max(0, x - toothW), height - toothH);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#faf6ee");
  grad.addColorStop(0.5, "#f7f2e7");
  grad.addColorStop(1, "#f4ede0");
  ctx.fillStyle = grad;
  ctx.fill();

  // Faint vertical paper-roll edge shading
  const sideGrad = ctx.createLinearGradient(0, 0, width, 0);
  sideGrad.addColorStop(0, "rgba(75, 58, 38, 0.06)");
  sideGrad.addColorStop(0.05, "rgba(75, 58, 38, 0)");
  sideGrad.addColorStop(0.95, "rgba(75, 58, 38, 0)");
  sideGrad.addColorStop(1, "rgba(75, 58, 38, 0.06)");
  ctx.fillStyle = sideGrad;
  ctx.fill();

  // Subtle deterministic paper grain flecks
  ctx.fillStyle = "rgba(42, 34, 24, 0.045)";
  for (let i = 0; i < 240; i += 1) {
    const px = ((i * 197 + 43) % (width - 24)) + 12;
    const py = ((i * 353 + 71) % (height - 40)) + 20;
    const sz = (i % 3) + 1;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();
}

/** Draws a charming hand-drawn smiley emblem at (cx, cy). */
function drawSmileyMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, ink: string): void {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Two cute dot eyes
  ctx.beginPath();
  ctx.arc(cx - radius * 0.34, cy - radius * 0.16, 3.2, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.34, cy - radius * 0.16, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Warm smile arc
  ctx.beginPath();
  ctx.arc(cx, cy + radius * 0.04, radius * 0.5, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawDashedRule(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

/** Draws a crisp decorative receipt barcode centered horizontally. */
function drawReceiptBarcode(ctx: CanvasRenderingContext2D, cx: number, y: number, barHeight: number, serial: string, ink: string): void {
  const weights = [
    3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 3, 2, 1, 1, 3, 1, 2, 2,
    1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 3, 1,
    2, 1, 1, 3, 2, 1, 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3,
  ] as const;
  const unit = 3.2;
  const totalWidth = weights.reduce((sum, w) => sum + w * unit, 0);
  let cursor = cx - totalWidth / 2;

  ctx.save();
  ctx.fillStyle = ink;
  for (let i = 0; i < weights.length; i += 1) {
    const w = (weights[i] ?? 1) * unit;
    if (i % 2 === 0) {
      ctx.fillRect(cursor, y, w, barHeight);
    }
    cursor += w;
  }

  ctx.font = `400 17px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(31, 29, 26, 0.72)";
  ctx.fillText(serial, cx, y + barHeight + 8);
  ctx.restore();
}

function renderThermalReceiptFrame(
  ctx: CanvasRenderingContext2D,
  spec: FrameSpec,
  images: readonly HTMLImageElement[],
  filmLookId: FilmLookId,
  meta: StripMeta,
  now: Date,
): void {
  const ink = "#1f1d1a";
  const inkSoft = "rgba(31, 29, 26, 0.68)";
  const ruleColor = "rgba(31, 29, 26, 0.28)";

  drawThermalPaperBase(ctx, spec.width, spec.height);

  // Header emblem & cafe receipt title
  drawSmileyMark(ctx, spec.width / 2, 66, 26, ink);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.font = `700 28px ${MONO_FONT}`;
  ctx.fillText(meta.title || "CAFÉ PHOTOBOOTH", spec.width / 2, 126);

  const stamp = meta.dateLabel ? `${meta.dateLabel} · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}` : formatStripTimestamp(now);
  ctx.fillStyle = inkSoft;
  ctx.font = `400 18px ${MONO_FONT}`;
  ctx.fillText(stamp, spec.width / 2, 162);

  // Receipt metadata row
  const receiptNum = String(((now.getMonth() + 1) * 100 + now.getDate())).padStart(4, "0");
  ctx.font = `400 16px ${MONO_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(`RECEIPT #${receiptNum}`, 56, 198);
  ctx.textAlign = "right";
  ctx.fillText("3 CUTS · THERMAL", spec.width - 56, 198);
  ctx.restore();

  drawDashedRule(ctx, 56, spec.width - 56, 222, ruleColor);

  // 3 photo frames with crisp hairline thermal border
  for (let i = 0; i < spec.slots.length; i += 1) {
    const slot = spec.slots[i];
    const img = images[i];
    if (!slot || !img) continue;

    drawCroppedFilteredPhoto(ctx, img, slot, filmLookId);

    ctx.save();
    ctx.strokeStyle = "rgba(31, 29, 26, 0.78)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(slot.x, slot.y, slot.width, slot.height);

    // Subtle frame number tick in top-right corner
    ctx.fillStyle = "rgba(247, 242, 231, 0.85)";
    ctx.fillRect(slot.x + slot.width - 42, slot.y + 8, 34, 22);
    ctx.fillStyle = ink;
    ctx.font = `700 14px ${MONO_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1).padStart(2, "0"), slot.x + slot.width - 25, slot.y + 19);
    ctx.restore();
  }

  // Footer note, barcode & tiny studio imprint
  drawDashedRule(ctx, 56, spec.width - 56, 1546, ruleColor);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (meta.caption) {
    ctx.fillStyle = ink;
    ctx.font = `600 32px ${HAND_FONT}`;
    ctx.fillText(meta.caption, spec.width / 2, 1588);
  } else {
    ctx.fillStyle = inkSoft;
    ctx.font = `400 18px ${MONO_FONT}`;
    ctx.fillText("THANK YOU FOR SMILING", spec.width / 2, 1588);
  }
  ctx.restore();

  const serial = `SY-${now.getFullYear()}-${receiptNum}-03`;
  drawReceiptBarcode(ctx, spec.width / 2, 1624, 52, serial, ink);

  // Tiny tasteful studio imprint
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(31, 29, 26, 0.45)";
  ctx.font = `500 15px ${SANS_FONT}`;
  ctx.fillText("sayyesly · café booth", spec.width / 2, 1734);
  ctx.restore();
}

/** Clean fallback renderer for frames whose bespoke artwork arrives in Ticket 3. */
function renderDefaultStudioFrame(
  ctx: CanvasRenderingContext2D,
  spec: FrameSpec,
  images: readonly HTMLImageElement[],
  filmLookId: FilmLookId,
  meta: StripMeta,
): void {
  const isDark = spec.id === FrameId.NowPlaying || spec.id === FrameId.TheaterTicket;
  const bg =
    spec.id === FrameId.TheaterTicket
      ? "#591420"
      : spec.id === FrameId.NowPlaying
        ? "#181716"
        : "#faf5ec";
  const ink = isDark ? "#f7f1e7" : "#231b17";
  const muted = isDark ? "rgba(247, 241, 231, 0.65)" : "rgba(35, 27, 23, 0.62)";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, spec.width, spec.height);

  for (let i = 0; i < spec.slots.length; i += 1) {
    const slot = spec.slots[i];
    const img = images[i];
    if (!slot || !img) continue;
    drawCroppedFilteredPhoto(ctx, img, slot, filmLookId);
  }

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.font = `600 34px ${HAND_FONT}`;
  ctx.fillText(meta.caption || meta.title, spec.width / 2, spec.height - 104);

  ctx.fillStyle = muted;
  ctx.font = `500 16px ${SANS_FONT}`;
  ctx.fillText(`sayyesly · ${meta.dateLabel}`, spec.width / 2, spec.height - 48);
  ctx.restore();
}

/** Renders the completed photostrip onto a high-resolution offscreen canvas. */
export async function renderStripToCanvas(options: RenderStripOptions): Promise<HTMLCanvasElement> {
  if (typeof document === "undefined") {
    throw new Error("Photostrips can only be rendered in the browser.");
  }
  await document.fonts?.ready;

  const spec = getFrameSpec(options.frameId);
  const requiredShots = options.shots.slice(0, spec.shotCount);
  if (requiredShots.length < spec.shotCount || requiredShots.some((shot) => shot === null)) {
    throw new Error(`All ${spec.shotCount} shots are required before printing.`);
  }

  const images = await Promise.all(
    requiredShots.map((shot) => {
      if (!shot) throw new Error("Missing photo slot.");
      return loadImage(shot.dataUrl);
    }),
  );

  const canvas = document.createElement("canvas");
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable.");

  const now = options.now ?? new Date();
  const meta = sanitizeStripMeta(options.meta ?? {}, options.frameId, now);

  if (options.frameId === FrameId.ThermalReceipt) {
    renderThermalReceiptFrame(ctx, spec, images, options.filmLookId, meta, now);
  } else {
    renderDefaultStudioFrame(ctx, spec, images, options.filmLookId, meta);
  }

  return canvas;
}

/** Renders the completed photostrip into a PNG Blob (100% client-side). */
export async function renderStripToBlob(options: RenderStripOptions): Promise<Blob> {
  const canvas = await renderStripToCanvas(options);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not encode photostrip PNG."));
    }, "image/png");
  });
}

/** Renders the completed photostrip into a PNG data URL (100% client-side). */
export async function renderStripToDataUrl(options: RenderStripOptions): Promise<string> {
  const canvas = await renderStripToCanvas(options);
  return canvas.toDataURL("image/png");
}

/** Builds a clean download filename for a rendered strip PNG. */
export function stripFilename(frameId: FrameId, now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `sayyesly-booth-${frameId}-${yyyy}${mm}${dd}.png`;
}

async function toPngBlob(source: string | Blob): Promise<Blob> {
  if (source instanceof Blob) return source;
  const res = await fetch(source);
  return res.blob();
}

/** Triggers a direct browser download for a PNG data URL or Blob. */
export function downloadStripPng(source: string | Blob, filename: string): void {
  const url = source instanceof Blob ? URL.createObjectURL(source) : source;
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  if (source instanceof Blob) {
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}

/** Shares a rendered strip PNG via Web Share API when supported, falling back to PNG download. */
export async function shareStripPng(source: string | Blob, filename: string): Promise<StripSaveOutcome> {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    try {
      const blob = await toPngBlob(source);
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Cozy Photobooth Strip · sayyesly",
        });
        return StripSaveOutcome.Shared;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return StripSaveOutcome.Cancelled;
      }
      // Fall through to direct download when native share fails unexpectedly.
    }
  }

  downloadStripPng(source, filename);
  return StripSaveOutcome.Downloaded;
}
