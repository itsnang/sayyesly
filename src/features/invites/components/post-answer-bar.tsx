"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CalendarProvider } from "@/lib/analytics/events";
import { track } from "@/lib/analytics/track";
import { AnswerKind, type EnumValue } from "@/lib/enums";
import { getTheme } from "../themes";
import type { AnswerInput, PublicAnswer, PublicInvite, SubmitAnswerResult } from "../types";
import { buildGoogleCalendarUrl, calendarFilename } from "../utils/calendar";
import { saveStoryCard, StoryCardOutcome } from "../utils/story-card";

const CardState = { Idle: "idle", Saving: "saving", Saved: "saved", Error: "error" } as const;
type CardState = EnumValue<typeof CardState>;

type PostAnswerBarProps = {
  invite: PublicInvite;
  answer: PublicAnswer;
};

/**
 * Shared post-answer utility & viral bar shown once an Invite is answered
 * (never in Preview mode): Add to Calendar (Google + `.ics`) and Save Story
 * Card for `Yes` answers, plus a subtle "made with sayyesly" viral link.
 */
export function PostAnswerBar({ invite, answer }: PostAnswerBarProps) {
  const isYes = answer.answer === AnswerKind.Yes;
  const hasTime = isYes && Boolean(answer.startsAt);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [cardState, setCardState] = useState<CardState>(CardState.Idle);
  const menuRef = useRef<HTMLDivElement>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) clearTimeout(resetTimer.current);
  }, []);

  useEffect(() => {
    if (!calendarOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCalendarOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [calendarOpen]);

  const googleUrl = hasTime ? buildGoogleCalendarUrl(invite, answer) : null;
  const icsHref = hasTime ? `/api/invites/${encodeURIComponent(invite.slug)}/calendar` : null;

  const onSaveCard = async () => {
    if (cardState === CardState.Saving) return;
    if (resetTimer.current !== null) clearTimeout(resetTimer.current);
    setCardState(CardState.Saving);
    try {
      const outcome = await saveStoryCard(invite, answer);
      if (outcome === StoryCardOutcome.Cancelled) {
        setCardState(CardState.Idle);
        return;
      }
      setCardState(CardState.Saved);
      track("story_card_saved", { theme: invite.themeId });
      resetTimer.current = setTimeout(() => setCardState(CardState.Idle), 2600);
    } catch {
      setCardState(CardState.Error);
      resetTimer.current = setTimeout(() => setCardState(CardState.Idle), 3000);
    }
  };

  return (
    <>
      {/* Reserve scroll room below the Theme's answered screen so nothing stays hidden behind the dock. */}
      <div aria-hidden="true" style={{ height: isYes ? 124 : 68 }} />
      <aside
        aria-label="After your answer"
        style={{
          position: "fixed",
          left: "50%",
          bottom: "max(14px, env(safe-area-inset-bottom))",
          transform: "translateX(-50%)",
          zIndex: 60,
          width: isYes ? "min(410px, calc(100vw - 24px))" : "auto",
          maxWidth: "calc(100vw - 24px)",
          fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            background: "rgba(30, 23, 25, 0.9)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            color: "#fbf6ef",
            borderRadius: isYes ? 20 : 999,
            border: "1px solid rgba(255, 255, 255, 0.14)",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.24)",
            padding: isYes ? "10px 12px 9px" : "9px 16px",
          }}
        >
          {isYes && (
            <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
              {hasTime && (googleUrl || icsHref) && (
                <div ref={menuRef} style={{ position: "relative", flex: 1 }}>
                  <button
                    type="button"
                    aria-expanded={calendarOpen}
                    aria-haspopup="menu"
                    onClick={() => setCalendarOpen((open) => !open)}
                    style={{
                      width: "100%",
                      minHeight: 40,
                      padding: "8px 10px",
                      borderRadius: 12,
                      border: "1px solid rgba(255, 255, 255, 0.18)",
                      background: "rgba(255, 255, 255, 0.1)",
                      color: "#fbf6ef",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span aria-hidden="true">📅</span>
                    <span>Add to Calendar</span>
                  </button>

                  {calendarOpen && (
                    <div
                      role="menu"
                      style={{
                        position: "absolute",
                        left: 0,
                        bottom: "calc(100% + 8px)",
                        minWidth: 210,
                        background: "#231b1d",
                        border: "1px solid rgba(255, 255, 255, 0.16)",
                        borderRadius: 14,
                        boxShadow: "0 14px 32px rgba(0, 0, 0, 0.34)",
                        padding: 6,
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      {googleUrl && (
                        <a
                          role="menuitem"
                          href={googleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            track("calendar_added", { theme: invite.themeId, provider: CalendarProvider.Google });
                            setCalendarOpen(false);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 12px",
                            borderRadius: 9,
                            color: "#fbf6ef",
                            textDecoration: "none",
                            fontSize: 13,
                            fontWeight: 500,
                          }}
                        >
                          <span>Google Calendar</span>
                          <span aria-hidden="true" style={{ opacity: 0.65 }}>↗</span>
                        </a>
                      )}
                      {icsHref && (
                        <a
                          role="menuitem"
                          href={icsHref}
                          download={calendarFilename(invite)}
                          onClick={() => {
                            track("calendar_added", { theme: invite.themeId, provider: CalendarProvider.Ics });
                            setCalendarOpen(false);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 12px",
                            borderRadius: 9,
                            color: "#fbf6ef",
                            textDecoration: "none",
                            fontSize: 13,
                            fontWeight: 500,
                          }}
                        >
                          <span>Apple / Outlook (.ics)</span>
                          <span aria-hidden="true" style={{ opacity: 0.65 }}>↓</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={onSaveCard}
                disabled={cardState === CardState.Saving}
                style={{
                  flex: 1,
                  minHeight: 40,
                  padding: "8px 10px",
                  borderRadius: 12,
                  border: "none",
                  background: "#fbf6ef",
                  color: "#231b17",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: cardState === CardState.Saving ? "wait" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  whiteSpace: "nowrap",
                  opacity: cardState === CardState.Saving ? 0.75 : 1,
                }}
              >
                <span aria-hidden="true">✦</span>
                <span>
                  {cardState === CardState.Saving
                    ? "Creating…"
                    : cardState === CardState.Saved
                      ? "Story Card saved ✓"
                      : cardState === CardState.Error
                        ? "Try again"
                        : "Save Story Card"}
                </span>
              </button>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: isYes ? 8 : 0 }}>
            <Link
              href="/?utm_source=recipient_invite"
              onClick={() => track("make_your_own_clicked", { theme: invite.themeId })}
              style={{
                display: "inline-block",
                fontSize: 12,
                color: "rgba(251, 246, 239, 0.78)",
                textDecoration: "none",
                letterSpacing: "0.01em",
              }}
            >
              made with <strong style={{ color: "#fbf6ef", fontWeight: 600 }}>sayyesly</strong> · send one back →
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

type InviteViewClientProps = {
  invite: PublicInvite;
  isPreview: boolean;
  submitAnswer: (input: AnswerInput) => Promise<SubmitAnswerResult>;
};

/**
 * Client wrapper around the Invite's Theme so `PostAnswerBar` appears both when
 * opening an already-answered Invite and right after submitting a fresh Answer.
 */
export function InviteViewClient({ invite, isPreview, submitAnswer }: InviteViewClientProps) {
  const theme = getTheme(invite.themeId);
  const [answer, setAnswer] = useState<PublicAnswer | null>(invite.answer);

  if (!theme) return null;

  const handleSubmit = async (input: AnswerInput): Promise<SubmitAnswerResult> => {
    const result = await submitAnswer(input);
    if (result.answer && !result.preview) {
      setAnswer(result.answer);
    }
    return result;
  };

  return (
    <>
      <theme.Invite invite={invite} submitAnswer={handleSubmit} />
      {!isPreview && answer && <PostAnswerBar invite={invite} answer={answer} />}
    </>
  );
}
