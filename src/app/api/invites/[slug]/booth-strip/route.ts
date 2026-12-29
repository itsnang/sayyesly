import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { env } from "@/env";
import { isSameOriginRequest } from "@/lib/auth/same-origin";
import {
  BOOTH_STRIP_MAX_UPLOAD_BYTES,
  BoothStripUploadMime,
  boothStripObjectKey,
  isOwnedBoothStripUrl,
} from "@/lib/booth-strip-upload";
import { db } from "@/lib/db";
import { answers, invites } from "@/lib/db/schema";
import { AnswerKind, enumValues } from "@/lib/enums";
import { logger } from "@/lib/logger";
import { clientIp, RateLimit, rateLimitError } from "@/lib/rate-limit";
import { isUploadConfigured, presignUpload } from "@/lib/storage/r2";

const SLUG_RE = /^[A-Za-z0-9_-]{4,64}$/;

const presignSchema = z.object({
  action: z.literal("presign"),
  contentType: z.enum(enumValues(BoothStripUploadMime)),
  size: z.number().int().positive().max(BOOTH_STRIP_MAX_UPLOAD_BYTES),
});

const commitSchema = z.object({
  action: z.literal("commit"),
  publicUrl: z.url(),
});

const requestSchema = z.discriminatedUnion("action", [presignSchema, commitSchema]);

/**
 * Saves a couple's printed photobooth strip onto their confirmed `Yes` Invite.
 * 1) `{ action: "presign", contentType, size }` -> hands back a 5-min R2 PUT URL scoped to `booth-strips/<inviteId>/`.
 * 2) `{ action: "commit", publicUrl }` -> verifies prefix ownership and stores `answers.booth_strip_url`.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  if (!isSameOriginRequest(request.headers)) {
    return NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  }

  const { slug } = await context.params;
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  }

  const ip = clientIp(request.headers);
  const ipError = await rateLimitError(RateLimit.BoothStripByIp, ip);
  if (ipError) return NextResponse.json({ error: ipError }, { status: 429 });

  const inviteError = await rateLimitError(RateLimit.BoothStripByInvite, slug);
  if (inviteError) return NextResponse.json({ error: inviteError }, { status: 429 });

  if (!isUploadConfigured() || !env.R2_PUBLIC_URL) {
    return NextResponse.json(
      { error: "Saving strips to the invite isn't set up yet. Save the PNG to your device instead." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Use a JPG, PNG, or WebP photostrip under 2.5 MB." }, { status: 400 });
  }

  const invite = await db.query.invites.findFirst({
    where: eq(invites.slug, slug),
    columns: { id: true, slug: true },
    with: {
      answer: {
        columns: { id: true, kind: true },
      },
    },
  });

  if (!invite) {
    return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  }
  if (!invite.answer || invite.answer.kind !== AnswerKind.Yes) {
    return NextResponse.json(
      { error: "Say yes to the invite first before saving a date photostrip." },
      { status: 409 },
    );
  }

  if (parsed.data.action === "presign") {
    try {
      const key = boothStripObjectKey(invite.id, nanoid(16), parsed.data.contentType);
      const { uploadUrl, publicUrl } = await presignUpload(key, parsed.data.contentType, parsed.data.size);
      return NextResponse.json({ uploadUrl, publicUrl, contentType: parsed.data.contentType });
    } catch (error) {
      logger.error("booth_strip.presign_failed", error, { inviteId: invite.id });
      return NextResponse.json({ error: "Could not prepare upload. Please try again." }, { status: 500 });
    }
  }

  const { publicUrl } = parsed.data;
  if (!isOwnedBoothStripUrl(publicUrl, env.R2_PUBLIC_URL, invite.id)) {
    logger.warn("booth_strip.invalid_url", { inviteId: invite.id });
    return NextResponse.json({ error: "Invalid photostrip URL for this invite." }, { status: 400 });
  }

  try {
    await db
      .update(answers)
      .set({ boothStripUrl: publicUrl })
      .where(eq(answers.id, invite.answer.id));

    revalidatePath(`/invite/${invite.slug}`);
    revalidatePath(`/invite/${invite.slug}/booth`);
    return NextResponse.json({ boothStripUrl: publicUrl });
  } catch (error) {
    logger.error("booth_strip.commit_failed", error, { inviteId: invite.id });
    return NextResponse.json({ error: "Could not save photostrip to this invite." }, { status: 500 });
  }
}
