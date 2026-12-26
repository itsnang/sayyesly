import { Architects_Daughter, Caveat, Space_Grotesk } from "next/font/google";

// Inspired by https://lornsamnang.com/ typography system:
// - Caveat (400–700): expressive hand-drawn display headlines (`wf-h`) & warm script accents
// - Architects Daughter (400): handmade marker for `[LOVE NOTES]` region headers, eyebrows, notes & marginalia (`wf-m`, `wf-region`, `wf-note`)
// - Space Grotesk (400–700): crisp geometric sans for printed labels, dates, calendar & UI chrome
export const handFont = Caveat({
  variable: "--ln-font-hand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const markerFont = Architects_Daughter({
  variable: "--ln-font-marker",
  subsets: ["latin"],
  weight: "400",
});

export const printFont = Space_Grotesk({
  variable: "--ln-font-print",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
