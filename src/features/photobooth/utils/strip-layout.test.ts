import { describe, expect, test } from "bun:test";
import { FrameId } from "../enums";
import {
  ALL_FRAME_IDS,
  FRAME_CATALOG,
  MAX_STRIP_SLOTS,
  STRIP_META_LIMITS,
  computeCoverCrop,
  formatStripDate,
  formatStripTimestamp,
  getFrameSpec,
  sanitizeStripMeta,
} from "./strip-layout";

describe("FRAME_CATALOG", () => {
  test("defines all 5 frames with matching shot counts and strictly in-bounds slots", () => {
    expect(ALL_FRAME_IDS).toEqual([
      FrameId.ThermalReceipt,
      FrameId.TheaterTicket,
      FrameId.NowPlaying,
      FrameId.ScallopedBow,
      FrameId.ClassicGrid,
    ]);

    expect(getFrameSpec(FrameId.ThermalReceipt).shotCount).toBe(3);
    expect(getFrameSpec(FrameId.TheaterTicket).shotCount).toBe(4);
    expect(getFrameSpec(FrameId.NowPlaying).shotCount).toBe(3);
    expect(getFrameSpec(FrameId.ScallopedBow).shotCount).toBe(3);
    expect(getFrameSpec(FrameId.ClassicGrid).shotCount).toBe(4);

    for (const frameId of ALL_FRAME_IDS) {
      const spec = FRAME_CATALOG[frameId];
      expect(spec.id).toBe(frameId);
      expect(spec.shotCount).toBeLessThanOrEqual(MAX_STRIP_SLOTS);
      expect(spec.slots.length).toBe(spec.shotCount);
      expect(spec.width).toBeGreaterThanOrEqual(600);
      expect(spec.height).toBeGreaterThanOrEqual(900);

      for (const slot of spec.slots) {
        expect(slot.x).toBeGreaterThanOrEqual(0);
        expect(slot.y).toBeGreaterThanOrEqual(0);
        expect(slot.width).toBeGreaterThan(0);
        expect(slot.height).toBeGreaterThan(0);
        expect(slot.x + slot.width).toBeLessThanOrEqual(spec.width);
        expect(slot.y + slot.height).toBeLessThanOrEqual(spec.height);
      }
    }
  });
});

describe("computeCoverCrop", () => {
  test("center-crops a wider landscape photo horizontally to match a 3:2 slot without stretching", () => {
    // 1920x1080 (16:9) into 600x400 (3:2): keeps full height 1080, width = 1620, sx = 150
    const crop = computeCoverCrop(1920, 1080, 600, 400);
    expect(crop.sx).toBeCloseTo(150, 5);
    expect(crop.sy).toBe(0);
    expect(crop.sw).toBeCloseTo(1620, 5);
    expect(crop.sh).toBe(1080);
    expect(crop.sw / crop.sh).toBeCloseTo(600 / 400, 5);
  });

  test("center-crops a taller portrait photo vertically to match a 3:2 slot without out-of-bounds reads", () => {
    // 1000x2000 (1:2) into 600x400 (3:2): keeps full width 1000, height = 666.666..., sy = 666.666...
    const crop = computeCoverCrop(1000, 2000, 600, 400);
    expect(crop.sx).toBe(0);
    expect(crop.sw).toBe(1000);
    expect(crop.sh).toBeCloseTo(1000 / 1.5, 5);
    expect(crop.sy).toBeCloseTo((2000 - crop.sh) / 2, 5);
    expect(crop.sy + crop.sh).toBeLessThanOrEqual(2000);
  });

  test("center-crops a square image into a portrait 2x2 grid slot cleanly", () => {
    // 1000x1000 into 520x580: keeps full height 1000, width = 1000 * (520/580)
    const crop = computeCoverCrop(1000, 1000, 520, 580);
    expect(crop.sy).toBe(0);
    expect(crop.sh).toBe(1000);
    expect(crop.sw).toBeCloseTo(1000 * (520 / 580), 5);
    expect(crop.sx).toBeCloseTo((1000 - crop.sw) / 2, 5);
    expect(crop.sx).toBeGreaterThanOrEqual(0);
    expect(crop.sx + crop.sw).toBeLessThanOrEqual(1000);
  });

  test("returns the full source rect when aspect ratios already match", () => {
    expect(computeCoverCrop(1200, 800, 600, 400)).toEqual({
      sx: 0,
      sy: 0,
      sw: 1200,
      sh: 800,
    });
  });

  test("rejects zero, negative, or non-finite dimensions", () => {
    expect(() => computeCoverCrop(0, 100, 600, 400)).toThrow(RangeError);
    expect(() => computeCoverCrop(100, -1, 600, 400)).toThrow(RangeError);
    expect(() => computeCoverCrop(100, 100, Number.NaN, 400)).toThrow(RangeError);
    expect(() => computeCoverCrop(100, 100, 600, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("sanitizeStripMeta", () => {
  const fixedDate = new Date("2026-04-12T15:08:00.000Z");

  test("fills sensible frame defaults and formatted date when fields are omitted", () => {
    const meta = sanitizeStripMeta({}, FrameId.ThermalReceipt, fixedDate);
    expect(meta.caption).toBe(FRAME_CATALOG[FrameId.ThermalReceipt].defaults.caption);
    expect(meta.dateLabel).toBe(formatStripDate(fixedDate));
    expect(meta.title).toBe(FRAME_CATALOG[FrameId.ThermalReceipt].defaults.title);
  });

  test("trims, strips control characters/newlines, and clamps every field to its max length", () => {
    const longCaption = "  coffee\n\twith\u0007   my   favorite   person   in   the   entire   world   today  ";
    const meta = sanitizeStripMeta(
      {
        caption: longCaption,
        dateLabel: "  12/04/2026 \n EXTRA LONG DATE STAMP VALUE  ",
        title: "   SUNDAY   MORNING   CAFE   PHOTOBOOTH   EXTRA   ",
        song: "   Golden   Hour   (Acoustic   Late   Night   Version)   ",
        artist: "   The   Warm   Espresso   Quartet   Orchestra   ",
        row: "   ROW   A-123456789   ",
        show: "   MIDNIGHT   CINEMA   DOUBLE   FEATURE   SPECIAL   ",
      },
      FrameId.TheaterTicket,
      fixedDate,
    );

    expect(meta.caption).not.toContain("\n");
    expect(meta.caption).not.toContain("\t");
    expect(meta.caption).not.toContain("\u0007");
    expect(meta.caption).not.toContain("  ");
    expect(meta.caption.length).toBeLessThanOrEqual(STRIP_META_LIMITS.caption);
    expect(meta.dateLabel.length).toBeLessThanOrEqual(STRIP_META_LIMITS.dateLabel);
    expect(meta.title.length).toBeLessThanOrEqual(STRIP_META_LIMITS.title);
    expect(meta.song.length).toBeLessThanOrEqual(STRIP_META_LIMITS.song);
    expect(meta.artist.length).toBeLessThanOrEqual(STRIP_META_LIMITS.artist);
    expect(meta.row.length).toBeLessThanOrEqual(STRIP_META_LIMITS.row);
    expect(meta.show.length).toBeLessThanOrEqual(STRIP_META_LIMITS.show);
  });

  test("allows clearing caption to an empty string explicitly without forcing fallback", () => {
    const meta = sanitizeStripMeta({ caption: "   " }, FrameId.ThermalReceipt, fixedDate);
    expect(meta.caption).toBe("");
  });

  test("formats deterministic date and timestamp labels", () => {
    const dateLabel = formatStripDate(fixedDate);
    const stamp = formatStripTimestamp(fixedDate);
    expect(dateLabel.length).toBeGreaterThanOrEqual(8);
    expect(stamp).toContain(":");
  });
});
