import { FilmLookId, FrameId } from "../enums";
import type { CoverCropRect, FrameSpec, StripMeta } from "../types";

export const MAX_STRIP_SLOTS = 4;

export const ALL_FRAME_IDS: readonly FrameId[] = [
  FrameId.ThermalReceipt,
  FrameId.TheaterTicket,
  FrameId.NowPlaying,
  FrameId.ScallopedBow,
  FrameId.ClassicGrid,
] as const;

export const ALL_FILM_LOOK_IDS: readonly FilmLookId[] = [
  FilmLookId.WarmNatural,
  FilmLookId.VintageBw,
  FilmLookId.ThermalReceipt,
  FilmLookId.SoftKodachrome,
] as const;

export const STRIP_META_LIMITS = {
  caption: 44,
  dateLabel: 24,
  title: 28,
  song: 36,
  artist: 32,
  row: 12,
  show: 28,
  time: 8,
} as const;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;

/** Formats a calendar date for strip headers/footers (e.g. "APR 12, 2026"). */
export function formatStripDate(date: Date = new Date()): string {
  const month = MONTHS[date.getMonth()] ?? "JAN";
  const day = String(date.getDate()).padStart(2, "0");
  return `${month} ${day}, ${date.getFullYear()}`;
}

/** Formats a 24-hour clock label for strip headers (e.g. "15:08"). */
export function formatStripTime(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** Formats a compact receipt timestamp (e.g. "APR 12, 2026 · 15:08"). */
export function formatStripTimestamp(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${formatStripDate(date)} · ${hours}:${minutes}`;
}

export const FRAME_CATALOG: Readonly<Record<FrameId, FrameSpec>> = {
  [FrameId.ThermalReceipt]: {
    id: FrameId.ThermalReceipt,
    name: "Thermal Café Receipt",
    shortName: "Thermal",
    tagline: "3-cut thermal receipt strip",
    shotCount: 3,
    width: 720,
    height: 1780,
    slots: [
      { x: 56, y: 248, width: 608, height: 405 },
      { x: 56, y: 681, width: 608, height: 405 },
      { x: 56, y: 1114, width: 608, height: 405 },
    ],
    defaultLook: FilmLookId.ThermalReceipt,
    defaults: {
      caption: "coffee & us",
      dateLabel: "",
      title: "CAFÉ PHOTOBOOTH",
      song: "",
      artist: "",
      row: "",
      show: "",
      time: "",
    },
  },
  [FrameId.TheaterTicket]: {
    id: FrameId.TheaterTicket,
    name: "Crimson Theater Ticket",
    shortName: "Theater",
    tagline: "4-cut scalloped cinema stub",
    shotCount: 4,
    width: 720,
    height: 2140,
    slots: [
      { x: 64, y: 296, width: 592, height: 376 },
      { x: 64, y: 700, width: 592, height: 376 },
      { x: 64, y: 1104, width: 592, height: 376 },
      { x: 64, y: 1508, width: 592, height: 376 },
    ],
    defaultLook: FilmLookId.SoftKodachrome,
    defaults: {
      caption: "SAVE THE BEST MOMENT",
      dateLabel: "",
      title: "ADMIT TWO",
      song: "",
      artist: "",
      row: "ROW C · 04",
      show: "LATE MATINEE",
      time: "",
    },
  },
  [FrameId.NowPlaying]: {
    id: FrameId.NowPlaying,
    name: "Now Playing",
    shortName: "Playing",
    tagline: "3-cut matte player strip",
    shotCount: 3,
    width: 720,
    height: 1780,
    slots: [
      { x: 56, y: 84, width: 608, height: 405 },
      { x: 56, y: 517, width: 608, height: 405 },
      { x: 56, y: 950, width: 608, height: 405 },
    ],
    defaultLook: FilmLookId.WarmNatural,
    defaults: {
      caption: "on repeat",
      dateLabel: "",
      title: "NOW PLAYING",
      song: "Coffee With You",
      artist: "Sunday Afternoon",
      row: "",
      show: "",
      time: "",
    },
  },
  [FrameId.ScallopedBow]: {
    id: FrameId.ScallopedBow,
    name: "Scalloped Bow",
    shortName: "Scalloped",
    tagline: "3-cut cream ink-border print",
    shotCount: 3,
    width: 720,
    height: 1780,
    slots: [
      { x: 68, y: 146, width: 584, height: 400 },
      { x: 68, y: 582, width: 584, height: 400 },
      { x: 68, y: 1018, width: 584, height: 400 },
    ],
    defaultLook: FilmLookId.WarmNatural,
    defaults: {
      caption: "little moments together",
      dateLabel: "",
      title: "PHOTO STRIP",
      song: "",
      artist: "",
      row: "",
      show: "",
      time: "",
    },
  },
  [FrameId.ClassicGrid]: {
    id: FrameId.ClassicGrid,
    name: "Classic 2×2 Print",
    shortName: "2×2 Print",
    tagline: "4-shot matte studio grid",
    shotCount: 4,
    width: 1200,
    height: 1560,
    slots: [
      { x: 64, y: 76, width: 520, height: 580 },
      { x: 616, y: 76, width: 520, height: 580 },
      { x: 64, y: 688, width: 520, height: 580 },
      { x: 616, y: 688, width: 520, height: 580 },
    ],
    defaultLook: FilmLookId.VintageBw,
    defaults: {
      caption: "four frames, one afternoon",
      dateLabel: "",
      title: "STUDIO PRINT",
      song: "",
      artist: "",
      row: "",
      show: "",
      time: "",
    },
  },
};

export function getFrameSpec(frameId: FrameId): FrameSpec {
  return FRAME_CATALOG[frameId];
}

/**
 * Computes a centered aspect-fill ("object-fit: cover") source crop rectangle
 * so any landscape, portrait, or square image fills a slot without distortion
 * or out-of-bounds pixel reads.
 */
export function computeCoverCrop(srcW: number, srcH: number, dstW: number, dstH: number): CoverCropRect {
  if (!Number.isFinite(srcW) || !Number.isFinite(srcH) || !Number.isFinite(dstW) || !Number.isFinite(dstH)) {
    throw new RangeError("computeCoverCrop requires finite positive dimensions.");
  }
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    throw new RangeError("computeCoverCrop requires positive dimensions.");
  }

  const srcAspect = srcW / srcH;
  const dstAspect = dstW / dstH;

  if (Math.abs(srcAspect - dstAspect) < 1e-9) {
    return { sx: 0, sy: 0, sw: srcW, sh: srcH };
  }

  if (srcAspect > dstAspect) {
    const sw = Math.min(srcW, srcH * dstAspect);
    const sx = Math.max(0, (srcW - sw) / 2);
    return { sx, sy: 0, sw, sh: srcH };
  }

  const sh = Math.min(srcH, srcW / dstAspect);
  const sy = Math.max(0, (srcH - sh) / 2);
  return { sx: 0, sy, sw: srcW, sh };
}

function cleanText(value: string, maxLength: number): string {
  // Replace control characters (ASCII 0x00-0x1F, 0x7F) and collapse runs of whitespace.
  const normalized = value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return normalized.slice(0, maxLength).trimEnd();
}

function sanitizeField(value: string | undefined, fallback: string, maxLength: number): string {
  if (value === undefined) return cleanText(fallback, maxLength);
  return cleanText(value, maxLength);
}

/**
 * Normalizes and length-clamps all customizable strip metadata fields, filling
 * omitted fields from the selected frame's defaults and formatted date.
 */
export function sanitizeStripMeta(
  input: Partial<StripMeta>,
  frameId: FrameId,
  now: Date = new Date(),
): StripMeta {
  const defaults = FRAME_CATALOG[frameId].defaults;
  const defaultDate = defaults.dateLabel || formatStripDate(now);

  return {
    caption: sanitizeField(input.caption, defaults.caption, STRIP_META_LIMITS.caption),
    dateLabel: sanitizeField(input.dateLabel, defaultDate, STRIP_META_LIMITS.dateLabel),
    title: sanitizeField(input.title, defaults.title, STRIP_META_LIMITS.title),
    song: sanitizeField(input.song, defaults.song, STRIP_META_LIMITS.song),
    artist: sanitizeField(input.artist, defaults.artist, STRIP_META_LIMITS.artist),
    row: sanitizeField(input.row, defaults.row, STRIP_META_LIMITS.row),
    show: sanitizeField(input.show, defaults.show, STRIP_META_LIMITS.show),
    time: sanitizeField(input.time, defaults.time || formatStripTime(now), STRIP_META_LIMITS.time),
  };
}
