import { FilmLookId } from "../enums";

export type FilmLookSpec = {
  readonly id: FilmLookId;
  readonly name: string;
  /** CSS filter applied to live viewfinder video and shot thumbnails. */
  readonly cssFilter: string;
};

export const FILM_LOOK_CATALOG: Readonly<Record<FilmLookId, FilmLookSpec>> = {
  [FilmLookId.ThermalReceipt]: {
    id: FilmLookId.ThermalReceipt,
    name: "Thermal Receipt",
    cssFilter: "grayscale(1) contrast(1.28) brightness(1.04) sepia(0.1)",
  },
  [FilmLookId.WarmNatural]: {
    id: FilmLookId.WarmNatural,
    name: "Warm Natural",
    cssFilter: "contrast(1.04) saturate(1.06) sepia(0.08) brightness(1.02)",
  },
  [FilmLookId.VintageBw]: {
    id: FilmLookId.VintageBw,
    name: "Vintage B&W",
    cssFilter: "grayscale(1) contrast(1.18) brightness(1.02)",
  },
  [FilmLookId.SoftKodachrome]: {
    id: FilmLookId.SoftKodachrome,
    name: "Soft Kodachrome",
    cssFilter: "contrast(1.08) saturate(1.14) sepia(0.18) brightness(1.03)",
  },
};

export function getFilmLookSpec(look: FilmLookId): FilmLookSpec {
  return FILM_LOOK_CATALOG[look];
}

// 4x4 Bayer ordered dithering threshold matrix normalized to [-0.5, 0.5]
const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
] as const;

function clampByte(value: number): number {
  if (value <= 0) return 0;
  if (value >= 255) return 255;
  return Math.round(value);
}

/**
 * Applies the selected film look directly to RGBA image pixels on an offscreen
 * slot canvas so exported PNG strips stay consistent across every browser
 * (including Safari iOS where CanvasRenderingContext2D.filter can be flaky).
 */
export function applyFilmLookToImageData(imageData: ImageData, look: FilmLookId): void {
  const { data, width, height } = imageData;

  if (look === FilmLookId.ThermalReceipt) {
    // Thermal paper tones: warm charcoal ink (#1f1d1a) -> warm off-white paper (#f4efe4)
    const inkR = 31;
    const inkG = 29;
    const inkB = 26;
    const paperR = 244;
    const paperG = 239;
    const paperB = 228;
    const levels = 5; // multi-tone ordered dither keeps faces flattering while unmistakably thermal

    for (let y = 0; y < height; y += 1) {
      const rowOffset = y * width;
      const bayerRow = (y & 3) << 2;
      for (let x = 0; x < width; x += 1) {
        const idx = (rowOffset + x) << 2;
        const r = data[idx] ?? 0;
        const g = data[idx + 1] ?? 0;
        const b = data[idx + 2] ?? 0;

        // Rec. 709 luminance with gentle S-curve contrast boost
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const contrasted = Math.min(1, Math.max(0, (lum - 0.5) * 1.24 + 0.53));
        const bayerVal = BAYER_4X4[bayerRow | (x & 3)] ?? 0;
        const threshold = (bayerVal + 0.5) / 16 - 0.5;
        const dithered = Math.min(1, Math.max(0, contrasted + threshold * 0.24));
        const quantized = Math.round(dithered * (levels - 1)) / (levels - 1);

        data[idx] = clampByte(inkR + (paperR - inkR) * quantized);
        data[idx + 1] = clampByte(inkG + (paperG - inkG) * quantized);
        data[idx + 2] = clampByte(inkB + (paperB - inkB) * quantized);
      }
    }
    return;
  }

  if (look === FilmLookId.VintageBw) {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] ?? 0;
      const g = data[i + 1] ?? 0;
      const b = data[i + 2] ?? 0;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const boosted = clampByte((lum - 128) * 1.18 + 132);
      // Faint silver-gelatin warmth
      data[i] = clampByte(boosted * 1.01);
      data[i + 1] = boosted;
      data[i + 2] = clampByte(boosted * 0.97);
    }
    return;
  }

  if (look === FilmLookId.SoftKodachrome) {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] ?? 0;
      const g = data[i + 1] ?? 0;
      const b = data[i + 2] ?? 0;
      data[i] = clampByte((r - 128) * 1.08 + 136);
      data[i + 1] = clampByte((g - 128) * 1.05 + 131);
      data[i + 2] = clampByte((b - 128) * 1.03 + 118);
    }
    return;
  }

  // WarmNatural: subtle sunlit lift without altering natural skin tones
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    data[i] = clampByte((r - 128) * 1.04 + 132);
    data[i + 1] = clampByte((g - 128) * 1.03 + 130);
    data[i + 2] = clampByte((b - 128) * 1.02 + 124);
  }
}
