import { Geist, Mansalva, Nanum_Pen_Script } from "next/font/google";

// Inspired by Envelope: handmade marker for headlines, casual pen for notes & captions,
// and crisp Geist for small printed labels — no generic AI calligraphy fonts.
export const markerFont = Mansalva({
  variable: "--ln-font-marker",
  subsets: ["latin"],
  weight: "400",
});

export const penFont = Nanum_Pen_Script({
  variable: "--ln-font-pen",
  subsets: ["latin"],
  weight: "400",
});

export const printFont = Geist({
  variable: "--ln-font-print",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
