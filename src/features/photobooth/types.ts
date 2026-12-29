import type { FilmLookId, FrameId, ShotSource } from "./enums";

export type SlotRect = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export type CoverCropRect = {
  readonly sx: number;
  readonly sy: number;
  readonly sw: number;
  readonly sh: number;
};

export type StripMeta = {
  readonly caption: string;
  readonly dateLabel: string;
  readonly title: string;
  readonly song: string;
  readonly artist: string;
  readonly row: string;
  readonly show: string;
  readonly time: string;
};

export type FrameSpec = {
  readonly id: FrameId;
  readonly name: string;
  readonly shortName: string;
  readonly tagline: string;
  readonly shotCount: 3 | 4;
  readonly width: number;
  readonly height: number;
  readonly slots: readonly SlotRect[];
  readonly defaultLook: FilmLookId;
  readonly defaults: StripMeta;
};

export type CapturedShot = {
  readonly id: string;
  readonly dataUrl: string;
  readonly width: number;
  readonly height: number;
  readonly source: ShotSource;
};
