import "server-only";
import { currentThemeId } from "@/lib/theme-ids";
import { renderBinderOgImage } from "./binder/og-image";
import { renderChristmasCatOgImage } from "./christmas-cat/og-image";
import { renderEnvelopeOgImage } from "./envelope/og-image";
import { renderKittenSoftOgImage } from "./kitten-soft/og-image";
import { renderLoveNotesOgImage } from "./love-notes/og-image";
import { renderSweetFileOgImage } from "./sweet-file/og-image";
import { renderValentineKittenOgImage } from "./valentine-kitten/og-image";
import type { OgImageRenderer } from "./types";

// Server-only: renderers read fonts and images from disk.
const renderers: Record<string, OgImageRenderer> = {
  "kitten-soft": renderKittenSoftOgImage,
  // The night theme shares the daytime preview until it gets its own.
  "kitten-night": renderKittenSoftOgImage,
  envelope: renderEnvelopeOgImage,
  binder: renderBinderOgImage,
  "christmas-cat": renderChristmasCatOgImage,
  "love-notes": renderLoveNotesOgImage,
  "valentine-kitten": renderValentineKittenOgImage,
  "sweet-file": renderSweetFileOgImage,
};

export function getOgImageRenderer(themeId: string): OgImageRenderer | null {
  return renderers[currentThemeId(themeId)] ?? null;
}
