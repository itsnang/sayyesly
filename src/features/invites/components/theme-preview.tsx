"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/track";
import { AnswerKind } from "@/lib/enums";
import { zonedTimeToUtc } from "@/lib/time";
import { TimeChoiceKind } from "../enums";
import type { InviteFormValues } from "../schemas";
import { DEFAULT_THEME_ID, getTheme } from "../themes";
import type { AnswerInput, PublicInvite, SubmitAnswerResult } from "../types";
import { previewInvite } from "../utils/invite-content";
import { DEFAULT_TIME_OF_DAY } from "../utils/time-of-day";
import { PREVIEW_MESSAGE, PREVIEW_READY } from "./theme-preview-protocol";

const DEMO_THEMES = [
  { id: "love-notes", label: "Love Notes" },
  { id: "valentine-kitten", label: "Valentine Kitten" },
  { id: "envelope", label: "Envelope" },
  { id: "binder", label: "Binder" },
  { id: "kitten-soft", label: "Kitten Soft" },
] as const;

/**
 * What the preview shows: the Invite as it would be once saved, plus the
 * preview's own touches. `exampleQuestion` stands in for an empty question, so
 * the Theme never renders blank; mid-edit gaps (no name, no time zone) get stand-ins.
 */
function toPreviewInvite(values: InviteFormValues, exampleQuestion: string, allowSong: boolean): PublicInvite {
  const invite = previewInvite(
    {
      ...values,
      question: values.question || exampleQuestion,
      timezone: values.timezone || "UTC",
      timeOfDay: values.timeOfDay ?? DEFAULT_TIME_OF_DAY,
    },
    new Date(),
  );
  return {
    ...invite,
    recipientName: values.recipientName || "them",
    // The studio's Song picker plays it already; a second player in the studio iframe would play over it.
    // On /demo, keep the demo Song so visitors hear the full experience.
    song: allowSong ? invite.song : null,
    expired: false,
  };
}

/**
 * Renders a Theme from unsaved form values. Nothing is saved or sent. Without
 * `fixedValues` it waits for values posted from the invite editor (iframe mode).
 */
export function ThemePreview({ fixedValues, demoMode = false }: { fixedValues?: InviteFormValues; demoMode?: boolean }) {
  const [values, setValues] = useState<InviteFormValues | null>(fixedValues ?? null);
  const [answered, setAnswered] = useState<AnswerKind | null>(null);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (fixedValues) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== PREVIEW_MESSAGE) return;
      setValues(e.data.values as InviteFormValues);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, [fixedValues]);

  if (!values) return null;
  const theme = getTheme(values.themeId) ?? getTheme(DEFAULT_THEME_ID);
  if (!theme) return null;
  const invite = toPreviewInvite(values, theme.content.example.question, demoMode);
  const makeYoursHref = `/dashboard/invites/new?theme=${encodeURIComponent(invite.themeId)}`;

  async function submitAnswer(input: AnswerInput): Promise<SubmitAnswerResult> {
    if (demoMode) {
      track("demo_answered", { theme: invite.themeId, kind: input.answer });
      setAnswered(input.answer);
    }
    if (input.answer === AnswerKind.MaybeLater) return { preview: true, answer: { answer: AnswerKind.MaybeLater, startsAt: null, note: null } };
    const startsAt =
      input.choice.kind === TimeChoiceKind.Slot
        ? invite.timeSlots.find((s) => s.id === (input.choice as { timeSlotId: string }).timeSlotId)?.startsAt ?? null
        : zonedTimeToUtc(input.choice.date, input.choice.time, invite.timezone)?.toISOString() ?? null;
    return { preview: true, answer: { answer: AnswerKind.Yes, startsAt, note: input.note?.trim() || null } };
  }

  return (
    <>
      {/* Remount when the theme or replay counter changes so each demo starts from its first screen. */}
      <theme.Invite key={`${invite.themeId}-${replayKey}`} invite={invite} submitAnswer={submitAnswer} />

      {demoMode && (
        <div
          aria-label="Demo controls"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center font-sans"
        >
          {answered !== null && (
            <div className="pointer-events-auto mb-2.5 w-[calc(100%-24px)] max-w-[368px] rounded-[3px] border-[1.5px] border-ink bg-card px-4 py-3 text-ink shadow-[0_14px_28px_-14px_rgba(45,22,15,0.42)]">
              <p className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">demo · nothing sent</p>
              <p className="mt-1 text-[14px] font-semibold tracking-[-0.01em] text-ink">Ready to send yours?</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Link
                  href={makeYoursHref}
                  onClick={() => track("demo_cta_clicked", { theme: invite.themeId })}
                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-ink px-3.5 py-1.5 font-mono text-[12px] font-bold tracking-[0.06em] text-canvas uppercase transition hover:border-rose-deep hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                >
                  Make yours →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setAnswered(null);
                    setReplayKey((k) => k + 1);
                  }}
                  className="inline-flex min-h-9 items-center justify-center rounded-[3px] border border-ink/25 bg-surface/80 px-3 py-1.5 font-mono text-[11.5px] text-ink transition hover:border-ink hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                >
                  Replay
                </button>
              </div>
            </div>
          )}

          {/* Slim vintage stationery folder index tabs tucked along the bottom edge */}
          <div className="pointer-events-auto relative w-full bg-card/95 text-ink shadow-[0_-8px_24px_-16px_rgba(45,22,15,0.32)] backdrop-blur-sm">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-ink/25" />
            <div className="mx-auto flex max-w-[800px] items-end justify-between gap-2 px-2.5 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] sm:px-4">
              <nav aria-label="Switch demo Theme" className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto no-scrollbar">
                {DEMO_THEMES.map(({ id, label }, idx) => {
                  const active = invite.themeId === id;
                  const tabNum = `0${idx + 1}`;
                  return (
                    <Link
                      key={id}
                      href={`/demo?theme=${id}`}
                      aria-current={active ? "page" : undefined}
                      className={
                        active
                          ? "relative inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-t-[5px] border-x-[1.5px] border-t-[1.5px] border-b-2 border-x-ink border-t-ink border-b-rose-deep bg-card px-2.5 py-1.5 font-mono text-[11.5px] font-bold tracking-[0.02em] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose sm:px-3"
                          : "inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-t-[4px] border-x border-t border-b border-ink/20 border-b-ink/25 bg-surface/85 px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-ink/45 hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose sm:px-3"
                      }
                    >
                      <span aria-hidden="true" className={active ? "text-[10px] text-rose-deep" : "text-[10px] text-faint"}>
                        {tabNum}
                      </span>
                      <span className="whitespace-nowrap">{label}</span>
                    </Link>
                  );
                })}
              </nav>
              <Link
                href={makeYoursHref}
                onClick={() => track("demo_cta_clicked", { theme: invite.themeId })}
                className="inline-flex min-h-[36px] shrink-0 items-center rounded-[3px] border-[1.5px] border-ink bg-ink px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.06em] whitespace-nowrap text-canvas uppercase transition hover:-translate-y-px hover:border-rose-deep hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose motion-reduce:hover:translate-y-0 sm:px-3.5"
              >
                Make yours →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
