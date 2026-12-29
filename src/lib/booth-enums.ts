import type { EnumValue } from "@/lib/enums";

/** The 5 curated photostrip frames supported by the photobooth (shared with privacy analytics). */
export const BoothFrameId = {
  ThermalReceipt: "thermal-receipt",
  TheaterTicket: "theater-ticket",
  NowPlaying: "now-playing",
  ScallopedBow: "scalloped-bow",
  ClassicGrid: "classic-grid",
} as const;
export type BoothFrameId = EnumValue<typeof BoothFrameId>;

/** The 4 analog / thermal film looks supported by the photobooth (shared with privacy analytics). */
export const BoothFilmLookId = {
  WarmNatural: "warm-natural",
  VintageBw: "vintage-bw",
  ThermalReceipt: "thermal-receipt",
  SoftKodachrome: "soft-kodachrome",
} as const;
export type BoothFilmLookId = EnumValue<typeof BoothFilmLookId>;
