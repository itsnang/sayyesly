"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/track";
import { AnswerKind } from "@/lib/enums";
import { buildLoginDraftHref, GUEST_DRAFT_QUERY_PARAM, NEW_INVITE_PATH } from "@/lib/guest-draft-url";
import { zonedTimeToUtc } from "@/lib/time";
import { TimeChoiceKind } from "../enums";
import type { InviteFormValues } from "../schemas";
import { DEFAULT_THEME_ID, getTheme } from "../themes";
import type { AnswerInput, PublicInvite, SubmitAnswerResult } from "../types";
import { withExample } from "../utils/example";
import {
  encodeGuestDraft,
  GUEST_DRAFT_MAX_NAME,
  GUEST_DRAFT_MAX_QUESTION,
  saveGuestDraft,
  type GuestDraft,
} from "../utils/guest-draft";
import { previewInvite } from "../utils/invite-content";
import {
  OCCASION_PRESETS,
  occasionPresetPatch,
  type OccasionPreset,
  type OccasionPresetId,
} from "../utils/occasion-presets";
import { DEFAULT_TIME_OF_DAY } from "../utils/time-of-day";
import { PREVIEW_MESSAGE, PREVIEW_READY } from "./theme-preview-protocol";

const DEMO_THEMES = [
  { id: "love-notes", label: "Love Notes" },
  { id: "valentine-kitten", label: "Valentine Kitten" },
  { id: "envelope", label: "Envelope" },
  { id: "binder", label: "Binder" },
  { id: "kitten-soft", label: "Kitten Soft" },
] as const;

const DEMO_THEME_IDS: readonly string[] = DEMO_THEMES.map((t) => t.id);
const DEMO_PRESETS = OCCASION_PRESETS.filter((preset) => !preset.themeId || DEMO_THEME_IDS.includes(preset.themeId));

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
export function ThemePreview({
  fixedValues,
  demoMode = false,
  initialDraft,
}: {
  fixedValues?: InviteFormValues;
  demoMode?: boolean;
  initialDraft?: GuestDraft | undefined;
}) {
  const [values, setValues] = useState<InviteFormValues | null>(fixedValues ?? null);
  const [answered, setAnswered] = useState<AnswerKind | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draftName, setDraftName] = useState(initialDraft?.recipientName ?? "");
  const [draftQuestion, setDraftQuestion] = useState(initialDraft?.question ?? "");
  const [draftPresetId, setDraftPresetId] = useState<OccasionPresetId | null>(initialDraft?.presetId ?? null);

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

  const trimmedName = draftName.trim();
  const trimmedQuestion = draftQuestion.trim();
  const hasCustomDraft = Boolean(trimmedName || trimmedQuestion || draftPresetId);

  const currentDraft: GuestDraft = {
    themeId: invite.themeId,
    ...(trimmedName ? { recipientName: trimmedName } : {}),
    ...(trimmedQuestion ? { question: trimmedQuestion } : {}),
    ...(draftPresetId ? { presetId: draftPresetId } : {}),
  };

  const encodedDraft = demoMode ? encodeGuestDraft(currentDraft) : null;
  const saveHref = encodedDraft
    ? buildLoginDraftHref(encodedDraft)
    : buildLoginDraftHref(null, `${NEW_INVITE_PATH}?theme=${encodeURIComponent(invite.themeId)}`);

  function handleSaveDraftClick() {
    saveGuestDraft(currentDraft);
    track("demo_cta_clicked", { theme: invite.themeId });
  }

  function handleNameChange(nextName: string) {
    setDraftName(nextName);
    setValues((prev) => (prev ? { ...prev, recipientName: nextName.trim() || "you" } : prev));
  }

  function handleQuestionChange(nextQuestion: string) {
    setDraftQuestion(nextQuestion);
    setValues((prev) => (prev ? { ...prev, question: nextQuestion } : prev));
  }

  function handleApplyPreset(preset: OccasionPreset) {
    const patch = occasionPresetPatch(preset, DEMO_THEME_IDS);
    const nextThemeId = patch.themeId ?? invite.themeId;
    const nextTheme = getTheme(nextThemeId) ?? theme;
    setDraftPresetId(preset.id);
    setDraftQuestion(patch.question);
    setAnswered(null);
    setValues((prev) => {
      if (!prev) return prev;
      const merged: InviteFormValues = {
        ...prev,
        themeId: nextThemeId,
        question: patch.question,
        message: patch.message,
        timeOfDay: patch.timeOfDay,
        planPlace: patch.planPlace,
        planActivity: patch.planActivity,
        planDressCode: patch.planDressCode,
        planNotes: patch.planNotes,
        planTitle: patch.planTitle,
        planStops: patch.planStops,
      };
      return nextTheme ? withExample(merged, nextTheme.content).values : merged;
    });
  }

  function themeTabHref(id: string): string {
    if (!hasCustomDraft) return `/demo?theme=${id}`;
    const tabToken = encodeGuestDraft({ ...currentDraft, themeId: id });
    return tabToken ? `/demo?theme=${id}&${GUEST_DRAFT_QUERY_PARAM}=${tabToken}` : `/demo?theme=${id}`;
  }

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
          {customizeOpen && (
            <section
              aria-label="Customize demo draft"
              className="pointer-events-auto mb-2 w-[calc(100%-20px)] max-w-[460px] rounded-[4px] border-[1.5px] border-ink bg-card p-3.5 text-ink shadow-[0_14px_28px_-14px_rgba(45,22,15,0.45)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
                  Customize draft
                </span>
                <button
                  type="button"
                  onClick={() => setCustomizeOpen(false)}
                  aria-label="Close customize drawer"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[3px] border border-ink/20 bg-surface/80 font-mono text-[14px] leading-none text-ink transition hover:border-ink hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                >
                  ×
                </button>
              </div>

              <div
                role="group"
                aria-label="Occasion presets"
                className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
              >
                {DEMO_PRESETS.map((preset) => {
                  const active = draftPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleApplyPreset(preset)}
                      className={
                        active
                          ? "shrink-0 cursor-pointer rounded-full border border-ink bg-ink px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-canvas"
                          : "shrink-0 cursor-pointer rounded-full border border-ink/20 bg-surface/85 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-ink transition hover:border-ink/50 hover:bg-card"
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-mono text-[10.5px] font-semibold tracking-[0.06em] text-muted uppercase">
                    Recipient name
                  </span>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Maly"
                    maxLength={GUEST_DRAFT_MAX_NAME}
                    className="w-full rounded-[4px] border border-ink/25 bg-white px-2.5 py-1.5 text-[16px] text-ink outline-none placeholder:text-faint focus:border-ink sm:text-[13.5px]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block font-mono text-[10.5px] font-semibold tracking-[0.06em] text-muted uppercase">
                    Question
                  </span>
                  <input
                    type="text"
                    value={draftQuestion}
                    onChange={(e) => handleQuestionChange(e.target.value)}
                    placeholder={theme.content.example.question}
                    maxLength={GUEST_DRAFT_MAX_QUESTION}
                    className="w-full rounded-[4px] border border-ink/25 bg-white px-2.5 py-1.5 text-[16px] text-ink outline-none placeholder:text-faint focus:border-ink sm:text-[13.5px]"
                  />
                </label>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <Link
                  href={saveHref}
                  onClick={handleSaveDraftClick}
                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-ink px-3.5 py-1.5 font-mono text-[11.5px] font-bold tracking-[0.05em] text-canvas uppercase transition hover:border-rose-deep hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                >
                  Save &amp; get my link →
                </Link>
              </div>
            </section>
          )}

          {answered !== null && !customizeOpen && (
            <div className="pointer-events-auto mb-2.5 w-[calc(100%-24px)] max-w-[368px] rounded-[3px] border-[1.5px] border-ink bg-card px-4 py-3 text-ink shadow-[0_14px_28px_-14px_rgba(45,22,15,0.42)]">
              <p className="text-[14px] font-semibold tracking-[-0.01em] text-ink">Ready to send yours?</p>
              <div className="mt-2.5 flex items-center gap-2">
                <Link
                  href={saveHref}
                  onClick={handleSaveDraftClick}
                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-[3px] border-[1.5px] border-ink bg-ink px-3.5 py-1.5 font-mono text-[11.5px] font-bold tracking-[0.05em] text-canvas uppercase transition hover:border-rose-deep hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                >
                  Save &amp; get my link →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setAnswered(null);
                    setReplayKey((k) => k + 1);
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[3px] border border-ink/25 bg-surface/80 px-3 py-1.5 font-mono text-[11.5px] text-ink transition hover:border-ink hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                >
                  Replay
                </button>
              </div>
            </div>
          )}

          {/* Slim vintage stationery folder index tabs tucked along the bottom edge */}
          <div className="pointer-events-auto relative w-full bg-card/95 text-ink shadow-[0_-8px_24px_-16px_rgba(45,22,15,0.32)] backdrop-blur-sm">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-ink/25" />
            <div className="mx-auto flex max-w-[800px] items-end justify-between gap-1.5 px-2.5 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] sm:gap-2 sm:px-4">
              <nav aria-label="Switch demo Theme" className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto no-scrollbar">
                {DEMO_THEMES.map(({ id, label }) => {
                  const active = invite.themeId === id;
                  return (
                    <Link
                      key={id}
                      href={themeTabHref(id)}
                      onClick={() => {
                        if (hasCustomDraft) saveGuestDraft({ ...currentDraft, themeId: id });
                      }}
                      aria-current={active ? "page" : undefined}
                      className={
                        active
                          ? "relative inline-flex min-h-[36px] shrink-0 items-center rounded-t-[5px] border-x-[1.5px] border-t-[1.5px] border-b-2 border-x-ink border-t-ink border-b-rose-deep bg-card px-2.5 py-1.5 font-mono text-[11.5px] font-bold tracking-[0.02em] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose sm:px-3"
                          : "inline-flex min-h-[34px] shrink-0 items-center rounded-t-[4px] border-x border-t border-b border-ink/20 border-b-ink/25 bg-surface/85 px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-ink/45 hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose sm:px-3"
                      }
                    >
                      <span className="whitespace-nowrap">{label}</span>
                    </Link>
                  );
                })}
              </nav>

              <button
                type="button"
                aria-expanded={customizeOpen}
                onClick={() => setCustomizeOpen((open) => !open)}
                className={
                  customizeOpen
                    ? "relative inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-[3px] border-[1.5px] border-ink bg-rose-soft px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.04em] whitespace-nowrap text-ink uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                    : "relative inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-[3px] border border-ink/35 bg-surface px-2.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.04em] whitespace-nowrap text-ink uppercase transition hover:border-ink hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                }
              >
                <span aria-hidden="true">✎</span>
                <span className="sm:hidden">Edit</span>
                <span className="hidden sm:inline">Customize</span>
                {hasCustomDraft && !customizeOpen && (
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-rose-deep" />
                )}
              </button>

              <Link
                href={saveHref}
                onClick={handleSaveDraftClick}
                className="inline-flex min-h-[36px] shrink-0 items-center rounded-[3px] border-[1.5px] border-ink bg-ink px-2.5 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.04em] whitespace-nowrap text-canvas uppercase transition hover:-translate-y-px hover:border-rose-deep hover:bg-rose-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose motion-reduce:hover:translate-y-0 sm:px-3.5 sm:text-[11px] sm:tracking-[0.06em]"
              >
                Save &amp; get my link
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
