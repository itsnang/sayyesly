import { FrameId, StripField } from "../enums";
import { STRIP_META_LIMITS } from "./strip-layout";

export type StripFieldSpec = {
  readonly key: StripField;
  readonly label: string;
  readonly placeholder: string;
  readonly maxLength: number;
};

const CAPTION_FIELD: StripFieldSpec = {
  key: StripField.Caption,
  label: "Caption",
  placeholder: "coffee & us",
  maxLength: STRIP_META_LIMITS.caption,
};

const NOTE_FIELD: StripFieldSpec = {
  key: StripField.Caption,
  label: "Note",
  placeholder: "little moments together",
  maxLength: STRIP_META_LIMITS.caption,
};

const SIGNATURE_FIELD: StripFieldSpec = {
  key: StripField.Caption,
  label: "Signature",
  placeholder: "four frames, one afternoon",
  maxLength: STRIP_META_LIMITS.caption,
};

const DATE_FIELD: StripFieldSpec = {
  key: StripField.DateLabel,
  label: "Date",
  placeholder: "APR 12, 2026",
  maxLength: STRIP_META_LIMITS.dateLabel,
};

/** Which short text fields each frame prints, in the order the customizer shows them. */
export const FRAME_TEXT_FIELDS: Readonly<Record<FrameId, readonly StripFieldSpec[]>> = {
  [FrameId.ThermalReceipt]: [CAPTION_FIELD, DATE_FIELD],
  [FrameId.TheaterTicket]: [
    { key: StripField.Row, label: "Row", placeholder: "ROW C · 04", maxLength: STRIP_META_LIMITS.row },
    { key: StripField.Show, label: "Show", placeholder: "LATE MATINEE", maxLength: STRIP_META_LIMITS.show },
    DATE_FIELD,
    { key: StripField.Time, label: "Time", placeholder: "20:30", maxLength: STRIP_META_LIMITS.time },
  ],
  [FrameId.NowPlaying]: [
    { key: StripField.Song, label: "Song", placeholder: "Coffee With You", maxLength: STRIP_META_LIMITS.song },
    { key: StripField.Artist, label: "Artist", placeholder: "Sunday Afternoon", maxLength: STRIP_META_LIMITS.artist },
  ],
  [FrameId.ScallopedBow]: [NOTE_FIELD, DATE_FIELD],
  [FrameId.ClassicGrid]: [SIGNATURE_FIELD, DATE_FIELD],
};

export function getFrameTextFields(frameId: FrameId): readonly StripFieldSpec[] {
  return FRAME_TEXT_FIELDS[frameId];
}
