"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button, buttonClass, Note } from "@/components/shared/ui";
import { useShareState } from "../../hooks/use-share-state";

type CanDmBannerProps = {
  botUsername: string | null;
  /** Any of the Creator's Invites, used to re-check `canDm` directly through `useShareState`. */
  firstInviteId: string | null;
};

/**
 * Post-login banner shown on `/dashboard` whenever the bot cannot DM the
 * Creator yet (`canDm === false`). Opens Telegram at `/start` in one tap and
 * offers an instant live re-check (plus automatic refresh on return to the tab).
 */
export function CanDmBanner({ botUsername, firstInviteId }: CanDmBannerProps) {
  if (firstInviteId) {
    return <InviteBackedBanner botUsername={botUsername} inviteId={firstInviteId} />;
  }
  return <RefreshBackedBanner botUsername={botUsername} />;
}

function InviteBackedBanner({ botUsername, inviteId }: { botUsername: string | null; inviteId: string }) {
  const { canDm, refetch, isFetching } = useShareState(inviteId, { canDm: false, linkedGroups: [] });
  const [checked, setChecked] = useState(false);

  if (canDm) {
    return (
      <Note tone="ok" className="mb-6">
        <p className="font-medium">Telegram alerts are on.</p>
        <p className="mt-0.5 text-[13px] text-emerald-900/80">You&apos;ll get their answer in Telegram the moment they reply.</p>
      </Note>
    );
  }

  return (
    <BannerFrame
      botUsername={botUsername}
      checking={isFetching}
      stillWaiting={checked && !isFetching}
      onCheck={() => {
        setChecked(true);
        refetch();
      }}
    />
  );
}

function RefreshBackedBanner({ botUsername }: { botUsername: string | null }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [checked, setChecked] = useState(false);
  const [openedBot, setOpenedBot] = useState(false);

  useEffect(() => {
    if (!openedBot) return;
    const checkOnReturn = () => {
      if (document.hidden) return;
      startTransition(() => {
        router.refresh();
      });
    };
    window.addEventListener("focus", checkOnReturn);
    document.addEventListener("visibilitychange", checkOnReturn);
    return () => {
      window.removeEventListener("focus", checkOnReturn);
      document.removeEventListener("visibilitychange", checkOnReturn);
    };
  }, [openedBot, router]);

  return (
    <BannerFrame
      botUsername={botUsername}
      checking={isPending}
      stillWaiting={checked && !isPending}
      onOpenBot={() => setOpenedBot(true)}
      onCheck={() => {
        setChecked(true);
        startTransition(() => {
          router.refresh();
        });
      }}
    />
  );
}

function BannerFrame({
  botUsername,
  checking,
  stillWaiting,
  onOpenBot,
  onCheck,
}: {
  botUsername: string | null;
  checking: boolean;
  stillWaiting: boolean;
  onOpenBot?: () => void;
  onCheck: () => void;
}) {
  const botUrl = botUsername ? `https://t.me/${botUsername}?start=hello` : null;

  return (
    <Note tone="warn" className="mb-6 border-[1.5px] border-amber-700/60 bg-amber-50/90">
      <p className="text-[14px] font-semibold text-amber-950">Enable Telegram alerts</p>
      <p className="mt-0.5 text-[13px] text-amber-950/85">
        Tap <b>Start</b> in {botUsername ? `@${botUsername}` : "the bot"} so their answer reaches your Telegram right away.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        {botUrl && (
          <a
            href={botUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpenBot}
            className={buttonClass("telegram", "sm", "w-full sm:w-auto")}
          >
            Enable Telegram alerts ↗
          </a>
        )}
        <Button variant="secondary" size="sm" onClick={onCheck} disabled={checking} className="w-full sm:w-auto">
          {checking ? "Checking…" : "I tapped Start — check now"}
        </Button>
      </div>
      {stillWaiting && (
        <p className="mt-2 text-[12.5px] font-medium text-amber-900">
          Still not connected — tap <b>Start</b> in {botUsername ? `@${botUsername}` : "the bot"}, then check again.
        </p>
      )}
    </Note>
  );
}
