"use client";

import Image from "next/image";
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
  const savedStripUrl = isYes ? (answer.boothStripUrl ?? null) : null;
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [stripOpen, setStripOpen] = useState(false);
  const [cardState, setCardState] = useState<CardState>(CardState.Idle);
  const menuRef = useRef<HTMLDivElement>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current !== null) clearTimeout(resetTimer.current);
  }, []);

  useEffect(() => {
    if (!stripOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStripOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [stripOpen]);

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
      <div aria-hidden="true" style={{ height: isYes ? (savedStripUrl ? 186 : 168) : 68 }} />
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
            background: "rgba(251, 246, 239, 0.94)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            color: "#231b17",
            borderRadius: isYes ? 12 : 999,
            border: "1px solid rgba(35, 27, 23, 0.14)",
            boxShadow: "0 12px 28px -12px rgba(60, 30, 20, 0.34)",
            padding: isYes ? "10px 12px 9px" : "8px 16px",
          }}
        >
          {isYes && (
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {/* Primary couple keepsake row: either view saved strip or open the wooden café photobooth */}
              {savedStripUrl ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 8px",
                    borderRadius: 9,
                    border: "1px solid rgba(120, 23, 33, 0.24)",
                    background: "#fffaf2",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setStripOpen(true)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                      padding: 0,
                      border: "none",
                      background: "transparent",
                      color: "#231b17",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <Image
                      src={savedStripUrl}
                      alt="Our saved date photostrip"
                      width={34}
                      height={52}
                      unoptimized
                      style={{
                        height: 44,
                        width: "auto",
                        borderRadius: 4,
                        border: "1px solid rgba(35, 27, 23, 0.16)",
                        background: "#ffffff",
                        objectFit: "contain",
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#231b17", lineHeight: 1.2 }}>
                        Our date photostrip ♥
                      </span>
                      <span style={{ fontSize: 11.5, color: "#6b5d57", lineHeight: 1.3 }}>
                        Tap to view keepsake
                      </span>
                    </span>
                  </button>
                  <Link
                    href={`/invite/${encodeURIComponent(invite.slug)}/booth`}
                    style={{
                      flexShrink: 0,
                      minHeight: 34,
                      padding: "6px 10px",
                      borderRadius: 7,
                      border: "1px solid #5e1119",
                      background: "#781721",
                      color: "#fdf7ec",
                      fontSize: 12,
                      fontWeight: 600,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    New strip →
                  </Link>
                </div>
              ) : (
                <Link
                  href={`/invite/${encodeURIComponent(invite.slug)}/booth`}
                  style={{
                    width: "100%",
                    minHeight: 40,
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "1px solid #5e1119",
                    background: "#781721",
                    color: "#fdf7ec",
                    fontSize: 13.5,
                    fontWeight: 600,
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <span>Take photobooth strips together</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}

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
                      minHeight: 38,
                      padding: "8px 10px",
                      borderRadius: 7,
                      border: "1px solid rgba(35, 27, 23, 0.18)",
                      background: "#ffffff",
                      color: "#231b17",
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Add to calendar
                  </button>

                  {calendarOpen && (
                    <div
                      role="menu"
                      style={{
                        position: "absolute",
                        left: 0,
                        bottom: "calc(100% + 8px)",
                        minWidth: 204,
                        background: "#fbf6ef",
                        border: "1px solid rgba(35, 27, 23, 0.16)",
                        borderRadius: 10,
                        boxShadow: "0 14px 30px -10px rgba(60, 30, 20, 0.3)",
                        padding: 5,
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
                            padding: "9px 11px",
                            borderRadius: 7,
                            color: "#231b17",
                            textDecoration: "none",
                            fontSize: 13,
                            fontWeight: 500,
                          }}
                        >
                          <span>Google Calendar</span>
                          <span aria-hidden="true" style={{ opacity: 0.55 }}>↗</span>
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
                            padding: "9px 11px",
                            borderRadius: 7,
                            color: "#231b17",
                            textDecoration: "none",
                            fontSize: 13,
                            fontWeight: 500,
                          }}
                        >
                          <span>Apple / Outlook (.ics)</span>
                          <span aria-hidden="true" style={{ opacity: 0.55 }}>↓</span>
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
                  minHeight: 38,
                  padding: "8px 10px",
                  borderRadius: 7,
                  border: "1px solid #231b17",
                  background: "#231b17",
                  color: "#fbf6ef",
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: cardState === CardState.Saving ? "wait" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  whiteSpace: "nowrap",
                  opacity: cardState === CardState.Saving ? 0.7 : 1,
                }}
              >
                {cardState === CardState.Saving
                  ? "Saving…"
                  : cardState === CardState.Saved
                    ? "Saved"
                    : cardState === CardState.Error
                      ? "Try again"
                      : "Save card"}
              </button>
              </div>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: isYes ? 8 : 0 }}>
            <Link
              href="/?utm_source=recipient_invite"
              onClick={() => track("make_your_own_clicked", { theme: invite.themeId })}
              style={{
                display: "inline-block",
                fontSize: 12,
                color: "#6b5d57",
                textDecoration: "none",
              }}
            >
              made with <strong style={{ color: "#231b17", fontWeight: 600 }}>sayyesly</strong> · send one →
            </Link>
          </div>
        </div>
      </aside>

      {stripOpen && savedStripUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Our date photostrip"
          onClick={() => setStripOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            background: "rgba(25, 16, 10, 0.78)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(400px, 100%)",
              maxHeight: "90vh",
              background: "#fbf6ef",
              color: "#231b17",
              borderRadius: 16,
              border: "1px solid rgba(35, 27, 23, 0.16)",
              boxShadow: "0 24px 48px -18px rgba(0, 0, 0, 0.55)",
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Our date photostrip ♥</span>
              <button
                type="button"
                aria-label="Close photostrip"
                onClick={() => setStripOpen(false)}
                style={{
                  minWidth: 32,
                  minHeight: 32,
                  borderRadius: 999,
                  border: "1px solid rgba(35, 27, 23, 0.18)",
                  background: "#ffffff",
                  color: "#231b17",
                  fontSize: 16,
                  lineHeight: 1,
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                display: "flex",
                justifyContent: "center",
                padding: "4px 0",
              }}
            >
              <Image
                src={savedStripUrl}
                alt="Our saved date photostrip"
                width={540}
                height={1350}
                unoptimized
                style={{
                  maxHeight: "62vh",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                  borderRadius: 6,
                  boxShadow: "0 12px 26px -12px rgba(35, 27, 23, 0.45)",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <a
                href={savedStripUrl}
                download={`sayyesly-date-strip-${invite.slug}.jpg`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  flex: 1,
                  minHeight: 40,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #231b17",
                  background: "#231b17",
                  color: "#fbf6ef",
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                Save image
              </a>
              <Link
                href={`/invite/${encodeURIComponent(invite.slug)}/booth`}
                style={{
                  flex: 1,
                  minHeight: 40,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #5e1119",
                  background: "#781721",
                  color: "#fdf7ec",
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                Take another →
              </Link>
            </div>
          </div>
        </div>
      )}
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
