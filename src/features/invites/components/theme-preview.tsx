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
  { id: "christmas-cat", label: "Christmas Cat" },
  { id: "kitten-soft", label: "Kitten Soft" },
  { id: "envelope", label: "Envelope" },
  { id: "binder", label: "Binder" },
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
    <div className={demoMode ? "pb-24" : undefined}>
      {/* Remount when the theme or replay counter changes so each demo starts from its first screen. */}
      <theme.Invite key={`${invite.themeId}-${replayKey}`} invite={invite} submitAnswer={submitAnswer} />

      {demoMode && (
        <div
          aria-label="Demo controls"
          className="pointer-events-none fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-[640px] flex-col items-center gap-2 font-sans"
        >
          {answered !== null && (
            <div className="pointer-events-auto w-full max-w-[420px] rounded-[16px] border border-white/15 bg-[#1e1719]/92 px-4 py-3.5 text-[#fbf6ef] shadow-[0_14px_34px_rgba(0,0,0,0.34)] backdrop-blur-md">
              <p className="text-[14px] font-semibold tracking-[-0.01em]">Ready to send yours?</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#fbf6ef]/75">
                Pick a Theme, add your plan &amp; song, and get their answer on Telegram.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <Link
                  href={makeYoursHref}
                  onClick={() => track("demo_cta_clicked", { theme: invite.themeId })}
                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-rose px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-rose-deep"
                >
                  Make yours →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setAnswered(null);
                    setReplayKey((k) => k + 1);
                  }}
                  className="inline-flex min-h-9 items-center justify-center rounded-full border border-white/20 px-3.5 py-1.5 text-[12.5px] font-medium text-[#fbf6ef] transition hover:bg-white/10"
                >
                  Replay demo
                </button>
              </div>
            </div>
          )}

          <div className="pointer-events-auto flex w-full items-center gap-1.5 rounded-full border border-white/15 bg-[#1e1719]/88 p-1.5 text-[#fbf6ef] shadow-[0_10px_28px_rgba(0,0,0,0.28)] backdrop-blur-md">
            <nav aria-label="Switch demo Theme" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto no-scrollbar">
              {DEMO_THEMES.map(({ id, label }) => {
                const active = invite.themeId === id;
                return (
                  <Link
                    key={id}
                    href={`/demo?theme=${id}`}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "shrink-0 rounded-full bg-[#fbf6ef] px-3 py-1.5 text-[12px] font-semibold text-[#231b17] transition"
                        : "shrink-0 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-[#fbf6ef]/80 transition hover:bg-white/10 hover:text-[#fbf6ef]"
                    }
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
            <Link
              href={makeYoursHref}
              onClick={() => track("demo_cta_clicked", { theme: invite.themeId })}
              className="shrink-0 rounded-full bg-rose px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white transition hover:bg-rose-deep"
            >
              Make yours →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
