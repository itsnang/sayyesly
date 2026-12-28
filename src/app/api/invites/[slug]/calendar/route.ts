import type { NextRequest } from "next/server";
import { getPublicInvite } from "@/features/invites/server/data";
import { buildIcs, calendarFilename } from "@/features/invites/utils/calendar";
import { AnswerKind } from "@/lib/enums";
import { allow, clientIp, RateLimit } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/site";

const SLUG_RE = /^[\w-]{1,40}$/;

/**
 * GET /api/invites/[slug]/calendar → RFC 5545 `.ics` download for an answered
 * `Yes` Invite. Public and rate-limited per IP; returns 404 for unknown,
 * unanswered, or `maybe_later` Invites.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) {
    return new Response("Not found", { status: 404 });
  }

  const allowed = await allow(RateLimit.CalendarByIp, clientIp(request.headers));
  if (!allowed) {
    return new Response("Too many requests", {
      status: 429,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const invite = await getPublicInvite(slug);
  if (!invite || invite.answer?.answer !== AnswerKind.Yes || !invite.answer.startsAt) {
    return new Response("Not found", { status: 404 });
  }

  const ics = buildIcs(invite, invite.answer, {
    inviteUrl: `${SITE_URL}/invite/${invite.slug}`,
  });
  if (!ics) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${calendarFilename(invite)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
