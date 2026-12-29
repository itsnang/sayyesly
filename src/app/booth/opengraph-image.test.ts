import { describe, expect, test } from "bun:test";

const PNG_SIGNATURE = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("/booth/opengraph-image", () => {
  test("exports 1200x630 PNG metadata and renders a valid 1200x630 PNG response", async () => {
    const ogModule = await import("./opengraph-image");

    expect(ogModule.size).toEqual({ width: 1200, height: 630 });
    expect(ogModule.contentType).toBe("image/png");
    expect(typeof ogModule.alt).toBe("string");
    expect(ogModule.alt.length).toBeGreaterThan(10);
    expect(ogModule.alt.toLowerCase()).toContain("photobooth");

    const response = await ogModule.default();
    expect(response).toBeInstanceOf(Response);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("image/png");

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(bytes.byteLength).toBeGreaterThan(1024);
    expect(bytes.subarray(0, 8)).toEqual(PNG_SIGNATURE);

    // PNG IHDR chunk starts at byte 8 (4-byte length, 4-byte "IHDR", 4-byte width, 4-byte height).
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    expect(view.getUint32(16, false)).toBe(1200);
    expect(view.getUint32(20, false)).toBe(630);
  });
});
