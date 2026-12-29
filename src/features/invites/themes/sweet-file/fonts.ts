import { Space_Grotesk } from "next/font/google";

// Sweet File editorial stationery typography:
// - Caveat (--font-caveat) and Courier Prime 400/700 (--font-courier-prime) come from the root layout
//   without duplicating Google Font downloads.
// - Space Grotesk (--sf-font-label) loads only for Sweet File Invites for folder tabs & calendar numerals.
export const labelFont = Space_Grotesk({
  variable: "--sf-font-label",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
