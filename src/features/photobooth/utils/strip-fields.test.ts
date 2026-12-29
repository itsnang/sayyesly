import { describe, expect, test } from "bun:test";
import { FrameId, StripField } from "../enums";
import { ALL_FRAME_IDS, STRIP_META_LIMITS, sanitizeStripMeta } from "./strip-layout";
import { getFrameTextFields } from "./strip-fields";

describe("getFrameTextFields", () => {
  const keysFor = (frameId: FrameId) => getFrameTextFields(frameId).map((field) => field.key);

  test("adapts the editable fields to each frame", () => {
    expect(keysFor(FrameId.ThermalReceipt)).toEqual([StripField.Caption, StripField.DateLabel]);
    expect(keysFor(FrameId.TheaterTicket)).toEqual([
      StripField.Row,
      StripField.Show,
      StripField.DateLabel,
      StripField.Time,
    ]);
    expect(keysFor(FrameId.NowPlaying)).toEqual([StripField.Song, StripField.Artist]);
    expect(keysFor(FrameId.ScallopedBow)).toEqual([StripField.Caption, StripField.DateLabel]);
    expect(keysFor(FrameId.ClassicGrid)).toEqual([StripField.Caption, StripField.DateLabel]);
  });

  test("every field has a label and a max length that matches the sanitizer limit", () => {
    for (const frameId of ALL_FRAME_IDS) {
      const fields = getFrameTextFields(frameId);
      expect(fields.length).toBeGreaterThan(0);
      for (const field of fields) {
        expect(field.label.length).toBeGreaterThan(0);
        expect(field.maxLength).toBe(STRIP_META_LIMITS[field.key]);
      }
    }
  });
});

describe("sanitizeStripMeta time field", () => {
  const now = new Date(2026, 3, 12, 9, 5);

  test("defaults the Theater time to the current 24-hour clock", () => {
    expect(sanitizeStripMeta({}, FrameId.TheaterTicket, now).time).toBe("09:05");
  });

  test("clamps and cleans a custom time", () => {
    expect(sanitizeStripMeta({ time: "  8:30\n PM and more " }, FrameId.TheaterTicket, now).time).toBe("8:30 PM");
  });
});
