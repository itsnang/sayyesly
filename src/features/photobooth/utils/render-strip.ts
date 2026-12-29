"use client";

import { BOOTH_STRIP_MAX_UPLOAD_BYTES } from "@/lib/booth-strip-upload";
import { FilmLookId, FrameId, StripSaveOutcome } from "../enums";
import type { CapturedShot, StripMeta } from "../types";
import { renderClassicGridFrame } from "./frames/classic-grid";
import { STRIP_FONT_FACES, loadImage, type FrameRenderer } from "./frames/canvas-kit";
import { renderNowPlayingFrame } from "./frames/now-playing";
import { renderScallopedBowFrame } from "./frames/scalloped-bow";
import { renderTheaterTicketFrame } from "./frames/theater-ticket";
import { renderThermalReceiptFrame } from "./frames/thermal-receipt";
import { computeHandoffSize, encodeWithinBudget } from "./handoff-encoding";
import { getFrameSpec, sanitizeStripMeta } from "./strip-layout";

export type RenderStripOptions = {
  readonly frameId: FrameId;
  readonly filmLookId: FilmLookId;
  readonly shots: readonly (CapturedShot | null)[];
  readonly meta?: Partial<StripMeta>;
  readonly now?: Date;
};

/** Backdrop behind transparent ticket/receipt edges when flattening to JPEG for handoff. */
const HANDOFF_BACKDROP = "#f5ede0";

const FRAME_RENDERERS: Readonly<Record<FrameId, FrameRenderer>> = {
  [FrameId.ThermalReceipt]: renderThermalReceiptFrame,
  [FrameId.TheaterTicket]: renderTheaterTicketFrame,
  [FrameId.NowPlaying]: renderNowPlayingFrame,
  [FrameId.ScallopedBow]: renderScallopedBowFrame,
  [FrameId.ClassicGrid]: renderClassicGridFrame,
};

/** Waits for the strip's webfonts so canvas text never renders in a fallback face. */
async function ensureStripFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.all(STRIP_FONT_FACES.map((face) => document.fonts.load(face).catch(() => [])));
  await document.fonts.ready;
}

/** Renders the completed photostrip onto a high-resolution offscreen canvas. */
export async function renderStripToCanvas(options: RenderStripOptions): Promise<HTMLCanvasElement> {
  if (typeof document === "undefined") {
    throw new Error("Photostrips can only be rendered in the browser.");
  }
  await ensureStripFonts();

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

  FRAME_RENDERERS[options.frameId]({ ctx, spec, images, filmLookId: options.filmLookId, meta, now });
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

/** Renders the completed photostrip into a crisp PNG data URL (100% client-side). */
export async function renderStripToDataUrl(options: RenderStripOptions): Promise<string> {
  const canvas = await renderStripToCanvas(options);
  return canvas.toDataURL("image/png");
}

/**
 * Renders a compact JPEG Blob, guaranteed under `BOOTH_STRIP_MAX_UPLOAD_BYTES`,
 * ready to upload onto a confirmed Date Invite via `/api/invites/[slug]/booth-strip`.
 */
export async function renderStripForUpload(options: RenderStripOptions): Promise<Blob> {
  const source = await renderStripToCanvas(options);

  const dataUrl = encodeWithinBudget((attempt) => {
    const { width, height } = computeHandoffSize(source.width, source.height, attempt.scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable.");
    ctx.fillStyle = HANDOFF_BACKDROP;
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", attempt.quality);
  }, BOOTH_STRIP_MAX_UPLOAD_BYTES);

  const response = await fetch(dataUrl);
  return response.blob();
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
