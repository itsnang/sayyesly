import type { EnumValue } from "@/lib/enums";

/** Allowed raster MIME types for a couple photostrip saved to an Invite. */
export const BoothStripUploadMime = {
  Jpeg: "image/jpeg",
  Png: "image/png",
  Webp: "image/webp",
} as const;
export type BoothStripUploadMime = EnumValue<typeof BoothStripUploadMime>;

export const BOOTH_STRIP_MAX_UPLOAD_BYTES = 2_500_000;

const MIME_TO_EXT: Readonly<Record<BoothStripUploadMime, string>> = {
  [BoothStripUploadMime.Jpeg]: "jpg",
  [BoothStripUploadMime.Png]: "png",
  [BoothStripUploadMime.Webp]: "webp",
};

export function isAllowedBoothStripMime(value: string): value is BoothStripUploadMime {
  return (
    value === BoothStripUploadMime.Jpeg ||
    value === BoothStripUploadMime.Png ||
    value === BoothStripUploadMime.Webp
  );
}

export function boothStripExtension(mime: BoothStripUploadMime): string {
  return MIME_TO_EXT[mime];
}

export function boothStripObjectKey(inviteId: string, token: string, mime: BoothStripUploadMime): string {
  return `booth-strips/${inviteId}/${token}.${MIME_TO_EXT[mime]}`;
}

/**
 * Verifies a committed strip URL actually lives under this Invite's own R2 prefix
 * (`<r2PublicUrl>/booth-strips/<inviteId>/...`), preventing arbitrary URL injection.
 */
export function isOwnedBoothStripUrl(publicUrl: string, r2PublicUrl: string, inviteId: string): boolean {
  const base = r2PublicUrl.replace(/\/$/, "");
  const expectedPrefix = `${base}/booth-strips/${inviteId}/`;
  if (!publicUrl.startsWith(expectedPrefix)) return false;
  const suffix = publicUrl.slice(expectedPrefix.length);
  return /^[A-Za-z0-9_-]{8,64}\.(?:jpg|png|webp)$/.test(suffix);
}
