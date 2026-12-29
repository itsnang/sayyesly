import type { EnumValue } from "@/lib/enums";

/** The 5 curated photostrip frames supported by the photobooth. */
export const FrameId = {
  ThermalReceipt: "thermal-receipt",
  TheaterTicket: "theater-ticket",
  NowPlaying: "now-playing",
  ScallopedBow: "scalloped-bow",
  ClassicGrid: "classic-grid",
} as const;
export type FrameId = EnumValue<typeof FrameId>;

/** The 4 analog / thermal film looks applied in viewfinder preview and export. */
export const FilmLookId = {
  WarmNatural: "warm-natural",
  VintageBw: "vintage-bw",
  ThermalReceipt: "thermal-receipt",
  SoftKodachrome: "soft-kodachrome",
} as const;
export type FilmLookId = EnumValue<typeof FilmLookId>;

/** Lifecycle stage of one photobooth session. */
export const BoothPhase = {
  Idle: "idle",
  Countdown: "countdown",
  Capturing: "capturing",
  Printing: "printing",
  Printed: "printed",
} as const;
export type BoothPhase = EnumValue<typeof BoothPhase>;

/** Where a captured shot came from. */
export const ShotSource = {
  Camera: "camera",
  Upload: "upload",
} as const;
export type ShotSource = EnumValue<typeof ShotSource>;

/** Front or rear camera facing mode. */
export const CameraFacing = {
  User: "user",
  Environment: "environment",
} as const;
export type CameraFacing = EnumValue<typeof CameraFacing>;

/** Outcome when a visitor saves or shares a rendered strip PNG. */
export const StripSaveOutcome = {
  Shared: "shared",
  Downloaded: "downloaded",
  Cancelled: "cancelled",
} as const;
export type StripSaveOutcome = EnumValue<typeof StripSaveOutcome>;

/** Editable short-text fields a strip frame can expose in the customizer. */
export const StripField = {
  Caption: "caption",
  DateLabel: "dateLabel",
  Song: "song",
  Artist: "artist",
  Row: "row",
  Show: "show",
  Time: "time",
} as const;
export type StripField = EnumValue<typeof StripField>;
