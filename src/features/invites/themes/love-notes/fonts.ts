import { Cormorant_Garamond, Dancing_Script } from "next/font/google";

// Editorial serif for "THIS REMINDS ME OF", "Secret Admirer Society", and keepsake headings.
export const serifFont = Cormorant_Garamond({
  variable: "--ln-font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// Romantic calligraphy for the envelope card, wax-seal script, and "You" accents.
export const scriptFont = Dancing_Script({
  variable: "--ln-font-script",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
