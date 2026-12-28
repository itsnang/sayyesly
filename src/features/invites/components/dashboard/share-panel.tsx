"use client";

import { useState, useSyncExternalStore } from "react";
import { Button, buttonClass, inputClass, Note } from "@/components/shared/ui";
import { ShareChannel } from "@/lib/analytics/events";
import { track } from "@/lib/analytics/track";
import { useShareState } from "../../hooks/use-share-state";
import type { ShareState } from "../../types";
import { CopyButton } from "./copy-button";

const SHARE_TEASER = "I made you a little invite 💌";

const subscribe = () => () => {};
const getNativeShareSupport = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
const getServerNativeShareSupport = () => false;

function slugFromShareUrl(shareUrl: string): string | null {
  try {
    const match = /^\/invite\/([A-Za-z0-9_-]{1,60})\/?$/.exec(new URL(shareUrl).pathname);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

/**
 * The Share drawer's content: the invite link, ready to send, and one tap to
 * tell a group chat. `justCreated` adds the "it's ready" line after creating.
 *
 * Copy and Share stay usable even when `canDm === false` so mobile Creators are
 * never blocked; a non-blocking banner prompts them to start the bot (deep
 * linked via `?start=inv_<slug>`) and lets them re-check immediately.
 */
export function SharePanel({
  inviteId,
  shareUrl,
  linkCode,
  botUsername,
  recipientName,
  initialShareState,
  justCreated,
}: {
  inviteId: string;
  shareUrl: string;
  linkCode: string;
  botUsername: string | null;
  recipientName: string;
  /** As the page rendered it; re-read on return to the tab */
  initialShareState: ShareState;
  justCreated: boolean;
}) {
  const { canDm, linkedGroups, refetch, isFetching } = useShareState(inviteId, initialShareState);
  const [checkedAlerts, setCheckedAlerts] = useState(false);
  const canNativeShare = useSyncExternalStore(subscribe, getNativeShareSupport, getServerNativeShareSupport);
  const trimmedName = recipientName.trim();
  const who = trimmedName || "them";
  const hasChannel = canDm || linkedGroups.length > 0;
  const command = `/link ${linkCode}`;
  const slug = slugFromShareUrl(shareUrl);
  const startPayload = slug ? `inv_${slug}` : "hello";
  const openBotUrl = botUsername ? `https://t.me/${botUsername}?start=${encodeURIComponent(startPayload)}` : null;
  const telegramShare = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(SHARE_TEASER)}`;
  // Telegram's group picker; the bot receives `/start <Link code>` in the chosen group and links it.
  // No `admin` parameter: some Telegram apps drop the code when it's there.
  const addToGroup = botUsername ? `https://t.me/${botUsername}?startgroup=${encodeURIComponent(linkCode)}` : null;

  async function onNativeShare() {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return;
    try {
      await navigator.share({
        title: trimmedName ? `Invite for ${trimmedName}` : SHARE_TEASER,
        url: shareUrl,
      });
      track("link_shared", { channel: ShareChannel.Native });
    } catch (error) {
      // User cancelling the OS share sheet throws AbortError; ignore it.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  return (
    <div className="grid gap-8">
      <section aria-labelledby="share-link">
        {justCreated && <p className="mb-4 text-[15px] font-medium text-ink">Your invite is ready.</p>}
        <h3 id="share-link" className="text-[13.5px] font-medium text-ink">
          Link
        </h3>
        <p className="mt-0.5 text-[13px] text-muted">Send it to {who}. You&apos;ll hear the answer on Telegram.</p>
        <input readOnly value={shareUrl} aria-label="Invite link" className={`${inputClass} mt-3 text-muted`} />

        <div className="mt-2 grid gap-2">
          {canNativeShare && (
            <Button variant="primary" size="md" onClick={onNativeShare} className="w-full">
              Share…
            </Button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <CopyButton text={shareUrl} variant={canNativeShare ? "secondary" : "primary"} size="md" shareLink />
            <a
              href={telegramShare}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("link_shared", { channel: ShareChannel.Telegram })}
              className={buttonClass("secondary")}
            >
              Send in Telegram
            </a>
          </div>
          <a href={shareUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "sm", "w-full")}>
            Open preview ↗
          </a>
        </div>

        <p className="mt-2 text-[12.5px] text-muted">If you open it while logged in, you see a preview. Nothing you tap there is saved.</p>

        {!hasChannel && (
          <Note tone="warn" className="mt-3 border-[1.5px] border-amber-700/60 bg-amber-50/90">
            <p className="text-[14px] font-semibold text-amber-950">Enable Telegram alerts</p>
            <p className="mt-0.5 text-[13px] text-amber-950/85">
              Tap <b>Start</b> in {botUsername ? `@${botUsername}` : "the bot"} (or link a group below) so their answer reaches you.
            </p>
            <div className="mt-2.5 grid gap-2">
              {openBotUrl ? (
                <a href={openBotUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("telegram", "sm", "w-full")}>
                  Enable Telegram alerts ↗
                </a>
              ) : (
                <p className="text-[12.5px]">Open the bot in Telegram and tap Start.</p>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setCheckedAlerts(true);
                  refetch();
                }}
                disabled={isFetching}
                className="w-full"
              >
                {isFetching ? "Checking…" : "I tapped Start — check now"}
              </Button>
            </div>
            {checkedAlerts && !isFetching && (
              <p className="mt-2 text-[12.5px] font-medium text-amber-900">
                Still not connected — tap <b>Start</b> in {botUsername ? `@${botUsername}` : "the bot"}, then check again.
              </p>
            )}
          </Note>
        )}

        {hasChannel && checkedAlerts && (
          <Note tone="ok" className="mt-3">
            Telegram alerts are on — you&apos;ll get their answer right away.
          </Note>
        )}
      </section>

      <section aria-labelledby="share-groups" className="border-t border-ink/10 pt-6">
        <h3 id="share-groups" className="text-[13.5px] font-medium text-ink">
          Group chats <span className="font-normal text-faint">optional</span>
        </h3>
        <p className="mt-0.5 text-[13px] text-muted">Linked groups hear the answer the moment it comes in.</p>

        {linkedGroups.length > 0 && (
          <ul aria-label="Linked groups" className="mt-3 divide-y divide-ink/10 rounded-[7px] border border-ink/10">
            {linkedGroups.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3 px-3 py-2 text-[14px] text-ink">
                <span className="truncate">{g.title ?? "A group chat"}</span>
                <span className="shrink-0 text-[12.5px] text-emerald-800">Linked</span>
              </li>
            ))}
          </ul>
        )}

        {addToGroup && (
          <a href={addToGroup} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "md", "mt-3 w-full")}>
            {linkedGroups.length > 0 ? "Add another group" : "Add the bot to a group"}
          </a>
        )}

        <details className="mt-3">
          <summary className="cursor-pointer list-none text-[13px] text-muted hover:text-ink [&::-webkit-details-marker]:hidden">
            {addToGroup ? "Didn't work? Link it by hand" : "How to link a group"}
          </summary>
          <div className="mt-2 text-[13.5px] text-muted">
            <ol className="list-decimal space-y-1 pl-5">
              <li>Add {botUsername ? <span className="text-ink">@{botUsername}</span> : "the bot"} to the group.</li>
              <li>Send this message in the group:</li>
            </ol>
            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 rounded-[7px] border border-ink/10 bg-surface px-3 py-2 font-sans text-[14px] text-ink">{command}</code>
              <CopyButton text={command} label="Copy" />
            </div>
            <p className="mt-2 text-[12.5px] leading-snug">
              The button above can&apos;t link a group you can&apos;t add members to, or one the bot is already in. Anyone with this code can
              link a group, so keep it between friends.
            </p>
          </div>
        </details>
      </section>
    </div>
  );
}
