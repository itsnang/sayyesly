import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getPublicInvite, getInviteCreatorId } from "@/features/invites/server/data";
import { PhotoboothExperience, type BoothDateContext } from "@/features/photobooth/components/photobooth-experience";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";
import { getCurrentUser } from "@/lib/auth/session";
import { AnswerKind } from "@/lib/enums";
import { SITE_TITLE } from "@/lib/site";
import { isUploadConfigured } from "@/lib/storage/r2";

export const metadata: Metadata = {
  title: `Date Photobooth · ${SITE_TITLE}`,
  description: "Snap a cozy photostrip together on your date and save it right onto your invite keepsake.",
  robots: { index: false, follow: false },
};

function formatDateForBooth(startsAtIso: string | null | undefined, timeZone: string) {
  if (!startsAtIso) return { dateLabel: undefined, time: undefined };
  const date = new Date(startsAtIso);
  if (Number.isNaN(date.getTime())) return { dateLabel: undefined, time: undefined };

  const dateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);

  const time = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return { dateLabel, time };
}

export default async function InviteBoothPage({ params }: PageProps<"/invite/[slug]/booth">) {
  await connection();
  const { slug } = await params;

  const [invite, viewer, creatorId] = await Promise.all([
    getPublicInvite(slug),
    getCurrentUser(),
    getInviteCreatorId(slug),
  ]);
  if (!invite) notFound();

  const isCreator = viewer !== null && viewer.id === creatorId;
  const saidYes = invite.answer?.answer === AnswerKind.Yes;

  if (!saidYes && !isCreator) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#f3efe0] px-5 py-12 text-center text-[#261a11]">
        <div className="max-w-sm rounded-[18px] border-[2px] border-[#8b5d33] bg-[#fbf6ea] px-6 py-8 shadow-[0_18px_36px_-20px_rgba(62,36,14,0.38)]">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#7c5d3f] uppercase">Date Photobooth</p>
          <h1 className="font-hand mt-2 text-[34px] leading-tight font-bold text-[#261a11]">
            say yes first, then snap photos together
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#6b5a49]">
            The date photobooth unlocks once your invite is confirmed so you can print strips together on your date.
          </p>
          <Link
            href={`/invite/${encodeURIComponent(slug)}`}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-[10px] border-[1.5px] border-[#26180e] bg-[#26180e] px-5 py-2 text-[14px] font-semibold text-[#fdf7ec] transition hover:bg-[#3d291a]"
          >
            Back to your invite →
          </Link>
        </div>
      </main>
    );
  }

  const { dateLabel, time } = formatDateForBooth(invite.answer?.startsAt, invite.timezone);
  const placeOrActivity =
    invite.plan.place?.trim() ||
    invite.plan.title?.trim() ||
    invite.plan.activity?.trim() ||
    invite.plan.stops[0]?.place?.trim() ||
    invite.plan.stops[0]?.title?.trim() ||
    "our date together";

  const recipient = invite.recipientName.trim();
  const dateContext: BoothDateContext = {
    inviteSlug: invite.slug,
    backHref: `/invite/${encodeURIComponent(slug)}`,
    backLabel: "Back to our invite",
    badgeLabel: recipient ? `Date booth — with ${recipient}` : "Our date photobooth",
    subtitle: isCreator && !saidYes ? "Previewing your date photobooth" : "Snap a keepsake strip together",
    canSaveToInvite: saidYes,
    uploadsEnabled: isUploadConfigured(),
    savedStripUrl: invite.answer?.boothStripUrl ?? null,
    initialMeta: {
      caption: placeOrActivity,
      ...(dateLabel ? { dateLabel } : {}),
      ...(time ? { time } : {}),
    },
  };

  return (
    <>
      <PhotoboothExperience dateContext={dateContext} />
      {!isCreator && <TrackOnMount event="booth_opened" />}
    </>
  );
}
