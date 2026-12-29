import { describe, expect, test } from "bun:test";
import {
  BoothStripUploadMime,
  boothStripExtension,
  boothStripObjectKey,
  isAllowedBoothStripMime,
  isOwnedBoothStripUrl,
} from "./booth-strip-upload";

describe("booth-strip-upload contract", () => {
  test("allows only JPEG, PNG, and WebP MIME types", () => {
    expect(isAllowedBoothStripMime("image/jpeg")).toBe(true);
    expect(isAllowedBoothStripMime("image/png")).toBe(true);
    expect(isAllowedBoothStripMime("image/webp")).toBe(true);
    expect(isAllowedBoothStripMime("image/svg+xml")).toBe(false);
    expect(isAllowedBoothStripMime("text/html")).toBe(false);
    expect(isAllowedBoothStripMime("image/gif")).toBe(false);
  });

  test("builds deterministic object keys under the invite's own booth-strips prefix", () => {
    expect(boothStripExtension(BoothStripUploadMime.Jpeg)).toBe("jpg");
    expect(boothStripObjectKey("inv-123", "abcDEF123456", BoothStripUploadMime.Png)).toBe(
      "booth-strips/inv-123/abcDEF123456.png",
    );
  });

  test("accepts only R2 URLs under the invite's exact booth-strips prefix", () => {
    const r2 = "https://cdn.sayyesly.site/";
    const inviteId = "550e8400-e29b-41d4-a716-446655440000";

    expect(isOwnedBoothStripUrl(`https://cdn.sayyesly.site/booth-strips/${inviteId}/AbCd1234EfGh.jpg`, r2, inviteId)).toBe(true);
    expect(isOwnedBoothStripUrl(`https://cdn.sayyesly.site/booth-strips/${inviteId}/AbCd1234EfGh.png`, r2, inviteId)).toBe(true);

    // Rejects other invites, external domains, path traversal, or unexpected extensions
    expect(isOwnedBoothStripUrl(`https://cdn.sayyesly.site/booth-strips/other-id/AbCd1234EfGh.jpg`, r2, inviteId)).toBe(false);
    expect(isOwnedBoothStripUrl(`https://evil.example/booth-strips/${inviteId}/AbCd1234EfGh.jpg`, r2, inviteId)).toBe(false);
    expect(isOwnedBoothStripUrl(`https://cdn.sayyesly.site/booth-strips/${inviteId}/../secret.jpg`, r2, inviteId)).toBe(false);
    expect(isOwnedBoothStripUrl(`https://cdn.sayyesly.site/booth-strips/${inviteId}/AbCd1234EfGh.svg`, r2, inviteId)).toBe(false);
  });
});
