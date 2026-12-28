import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const KHMER_OG_FONT = "Kantumruy Pro";

export type OgFontSpec = {
  name: string;
  data: Buffer;
  style: "normal";
  weight: 400 | 700;
};

let khmerFontsPromise: Promise<OgFontSpec[]> | null = null;

/**
 * Loads the bundled Kantumruy Pro static TTF weights once per process so Satori
 * OG images render Khmer script cleanly alongside any Latin display face.
 */
export function loadKhmerOgFonts(): Promise<OgFontSpec[]> {
  if (!khmerFontsPromise) {
    khmerFontsPromise = Promise.all([
      readFile(join(process.cwd(), "assets/KantumruyPro-Regular.ttf")),
      readFile(join(process.cwd(), "assets/KantumruyPro-Bold.ttf")),
    ])
      .then(([regular, bold]): OgFontSpec[] => [
        { name: KHMER_OG_FONT, data: regular, style: "normal", weight: 400 },
        { name: KHMER_OG_FONT, data: bold, style: "normal", weight: 700 },
      ])
      .catch((err) => {
        khmerFontsPromise = null;
        throw err;
      });
  }
  return khmerFontsPromise;
}

/** True when text contains Khmer script (U+1780–U+17FF or Khmer Symbols U+19E0–U+19FF). */
export function hasKhmerText(text: string): boolean {
  return /[\u1780-\u17FF\u19E0-\u19FF]/.test(text);
}
