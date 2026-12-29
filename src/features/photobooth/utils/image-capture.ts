"use client";

import { ShotSource } from "../enums";
import type { CapturedShot } from "../types";

const MAX_CAPTURE_EDGE = 1440;
const ALLOWED_UPLOAD_MIME_PREFIX = "image/";
const DISALLOWED_IMAGE_MIMES = new Set(["image/svg+xml"]);

function nextShotId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function fitDimensions(width: number, height: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= MAX_CAPTURE_EDGE) return { width, height };
  const scale = MAX_CAPTURE_EDGE / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** Captures the current live video frame into a local JPEG data URL (never leaves the browser). */
export function captureVideoFrame(video: HTMLVideoElement, options: { mirrored: boolean }): CapturedShot {
  const srcW = video.videoWidth;
  const srcH = video.videoHeight;
  if (srcW <= 0 || srcH <= 0) {
    throw new Error("Camera stream is not ready yet.");
  }

  const target = fitDimensions(srcW, srcH);
  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable.");

  ctx.save();
  if (options.mirrored) {
    ctx.translate(target.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, target.width, target.height);
  ctx.restore();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  return {
    id: nextShotId("cam"),
    dataUrl,
    width: target.width,
    height: target.height,
    source: ShotSource.Camera,
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image file."));
    img.src = src;
  });
}

/**
 * Decodes a user-selected gallery image locally on an offscreen canvas and
 * downsizes huge camera rolls cleanly so strip rendering stays instant on mobile.
 */
export async function readImageFileAsShot(file: File): Promise<CapturedShot> {
  if (!file.type.startsWith(ALLOWED_UPLOAD_MIME_PREFIX) || DISALLOWED_IMAGE_MIMES.has(file.type)) {
    throw new Error("Please choose a JPG, PNG, or WebP photo.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;
    if (naturalW <= 0 || naturalH <= 0) {
      throw new Error("Selected photo has invalid dimensions.");
    }

    const target = fitDimensions(naturalW, naturalH);
    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable.");

    ctx.drawImage(img, 0, 0, target.width, target.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    return {
      id: nextShotId("upload"),
      dataUrl,
      width: target.width,
      height: target.height,
      source: ShotSource.Upload,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
