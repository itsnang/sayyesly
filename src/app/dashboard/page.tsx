import { PageHeading } from "@/components/shared/ui";
import { CanDmBanner } from "@/features/invites/components/dashboard/can-dm-banner";
import { InviteList } from "@/features/invites/components/dashboard/invite-list";
import { listMyInvites } from "@/features/invites/server/dashboard-data";
import { requireUser } from "@/lib/auth/session";
import { SITE_URL } from "@/lib/site";
import { getBotUsername } from "@/lib/telegram";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const [invites, botUsername] = await Promise.all([
    listMyInvites(user.id),
    user.canDm ? null : getBotUsername().catch(() => null),
  ]);
  return (
    <>
      <PageHeading
        eyebrow={invites.length > 0 ? `${invites.length} ${invites.length === 1 ? "invite" : "invites"}` : undefined}
        title="Your invites"
        description={invites.length > 0 ? "Open one to change the plan or send its link again." : undefined}
      />
      {!user.canDm && <CanDmBanner botUsername={botUsername} firstInviteId={invites[0]?.id ?? null} />}
      <InviteList invites={invites} siteUrl={SITE_URL} />
    </>
  );
}
