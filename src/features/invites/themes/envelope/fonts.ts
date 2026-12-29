import localFont from "next/font/local";
import { Mansalva, Nanum_Pen_Script } from "next/font/google";

export const markerFont = Mansalva({ variable: "--env-marker", subsets: ["latin"], weight: "400" });

export const penFont = Nanum_Pen_Script({ variable: "--env-pen", subsets: ["latin"], weight: "400" });

// Load Geist from our bundled assets/Geist-Regular.ttf (same file as the OG image)
// so Turbopack never fails on cached next/font/google multi-weight Geist queries on Vercel.
export const printFont = localFont({
  src: "../../../../../assets/Geist-Regular.ttf",
  variable: "--env-print",
  weight: "400 500",
  display: "swap",
});
