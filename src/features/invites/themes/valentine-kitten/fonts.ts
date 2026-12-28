import { Architects_Daughter, Caveat, Space_Grotesk } from "next/font/google";

// Inspired by https://lornsamnang.com/ typography system:
// - Caveat (400-700): expressive hand-drawn headlines & warm postcard script
// - Architects Daughter (400): handmade marker for buttons, prompts & margin notes
// - Space Grotesk (400-700): crisp geometric sans for calendar numbers & printed stamps
export const handFont = Caveat({
  variable: "--vk-font-hand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const markerFont = Architects_Daughter({
  variable: "--vk-font-marker",
  subsets: ["latin"],
  weight: "400",
});

export const printFont = Space_Grotesk({
  variable: "--vk-font-print",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
