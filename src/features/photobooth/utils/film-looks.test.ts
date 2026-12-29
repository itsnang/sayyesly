import { describe, expect, test } from "bun:test";
import { FilmLookId } from "../enums";
import { ALL_FILM_LOOK_IDS } from "./strip-layout";
import { FILM_LOOK_CATALOG, applyFilmLookToImageData, getFilmLookSpec } from "./film-looks";

function makeImageData(pixels: readonly (readonly [number, number, number])[], width: number): ImageData {
  const data = new Uint8ClampedArray(pixels.length * 4);
  pixels.forEach(([r, g, b], i) => {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  });
  return { data, width, height: pixels.length / width, colorSpace: "srgb" };
}

function pixelAt(image: ImageData, index: number): [number, number, number, number] {
  return [
    image.data[index * 4] ?? -1,
    image.data[index * 4 + 1] ?? -1,
    image.data[index * 4 + 2] ?? -1,
    image.data[index * 4 + 3] ?? -1,
  ];
}

describe("film look catalog", () => {
  test("lists all 4 looks in picker order with matching ids and display names", () => {
    expect(ALL_FILM_LOOK_IDS).toEqual([
      FilmLookId.WarmNatural,
      FilmLookId.VintageBw,
      FilmLookId.ThermalReceipt,
      FilmLookId.SoftKodachrome,
    ]);

    expect(ALL_FILM_LOOK_IDS.map((id) => getFilmLookSpec(id).name)).toEqual([
      "Warm Natural",
      "Vintage B&W",
      "Thermal Receipt",
      "Soft Kodachrome",
    ]);
    for (const id of ALL_FILM_LOOK_IDS) {
      expect(FILM_LOOK_CATALOG[id].id).toBe(id);
    }
  });

  test("maps every look to a distinct, non-empty CSS filter for live preview", () => {
    const filters = ALL_FILM_LOOK_IDS.map((id) => getFilmLookSpec(id).cssFilter);
    for (const filter of filters) {
      expect(filter.length).toBeGreaterThan(0);
      expect(filter).toMatch(/^([a-z-]+\([0-9.]+\)\s?)+$/);
    }
    expect(new Set(filters).size).toBe(filters.length);

    expect(getFilmLookSpec(FilmLookId.VintageBw).cssFilter).toContain("grayscale(1)");
    expect(getFilmLookSpec(FilmLookId.ThermalReceipt).cssFilter).toContain("grayscale(1)");
    expect(getFilmLookSpec(FilmLookId.WarmNatural).cssFilter).not.toContain("grayscale");
    expect(getFilmLookSpec(FilmLookId.SoftKodachrome).cssFilter).not.toContain("grayscale");
  });
});

describe("applyFilmLookToImageData", () => {
  const sample = [
    [200, 120, 90],
    [30, 60, 160],
    [250, 250, 250],
    [5, 5, 5],
  ] as const;

  test("Vintage B&W keeps the channels within a few levels of each other and preserves alpha", () => {
    const image = makeImageData(sample, 2);
    applyFilmLookToImageData(image, FilmLookId.VintageBw);
    for (let i = 0; i < sample.length; i += 1) {
      const [r, g, b, a] = pixelAt(image, i);
      expect(Math.abs(r - g)).toBeLessThanOrEqual(4);
      expect(Math.abs(g - b)).toBeLessThanOrEqual(10);
      expect(a).toBe(255);
    }
  });

  test("Thermal Receipt dithers onto a 5-tone warm ink-to-paper ramp", () => {
    const grad = Array.from({ length: 64 }, (_, i): readonly [number, number, number] => {
      const v = Math.round((i / 63) * 255);
      return [v, v, v];
    });
    const image = makeImageData(grad, 8);
    applyFilmLookToImageData(image, FilmLookId.ThermalReceipt);

    const tones = new Set<number>();
    for (let i = 0; i < grad.length; i += 1) {
      const [r, , b] = pixelAt(image, i);
      expect(r).toBeGreaterThanOrEqual(31);
      expect(r).toBeLessThanOrEqual(244);
      expect(b).toBeLessThanOrEqual(228);
      expect(r).toBeGreaterThanOrEqual(b);
      tones.add(r);
    }
    expect(tones.size).toBeLessThanOrEqual(5);
    expect(tones.size).toBeGreaterThanOrEqual(2);
  });

  test("Warm Natural and Soft Kodachrome warm the highlights (red lead over blue)", () => {
    for (const look of [FilmLookId.WarmNatural, FilmLookId.SoftKodachrome]) {
      const image = makeImageData([[200, 200, 200]], 1);
      applyFilmLookToImageData(image, look);
      const [r, , b] = pixelAt(image, 0);
      expect(r).toBeGreaterThan(b);
    }
  });

  test("every look clamps to valid bytes and never throws on extremes", () => {
    for (const look of ALL_FILM_LOOK_IDS) {
      const image = makeImageData([[0, 0, 0], [255, 255, 255]], 2);
      applyFilmLookToImageData(image, look);
      for (let i = 0; i < 2; i += 1) {
        for (const channel of pixelAt(image, i)) {
          expect(channel).toBeGreaterThanOrEqual(0);
          expect(channel).toBeLessThanOrEqual(255);
        }
      }
    }
  });
});
