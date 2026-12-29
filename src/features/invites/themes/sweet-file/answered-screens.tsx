"use client";

import { safeHttpUrl } from "@/lib/validation";
import type { Plan, PublicAnswer } from "../../types";
import { formatInZone, timezoneLabel } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { HorizontalPaperclip, MascotOtterSticker } from "./ornaments";
import { COLORS, FONT } from "./palette";

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Confirmed Sweet File keepsake shown after saying Yes and on every later visit.
 * `PostAnswerBar` (calendar export + clean keepsake Story Card) docks cleanly below.
 */
export function YesScreen({
  answer,
  plan,
  timezone,
  justAnswered,
}: {
  answer: PublicAnswer;
  plan: Plan;
  timezone: string;
  justAnswered: boolean;
}) {
  const when = answer.startsAt ? formatInZone(answer.startsAt, timezone) : null;
  const tz = answer.startsAt ? timezoneLabel(timezone, new Date(answer.startsAt)) : timezoneLabel(timezone);
  const stops = plan.stops;
  const singleHeadline = plan.activity?.trim() || plan.place?.trim() || null;
  const singleMap = safeHttpUrl(plan.mapUrl);

  return (
    <div
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.linen,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "42px 20px",
      }}
    >
      <div className="sf-rise" style={{ width: "min(420px, 100%)", position: "relative" }}>
        {/* Back sheet stack shadow */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate(5px, 6px)",
            backgroundColor: COLORS.cardSheetBack,
            border: `1px solid ${COLORS.cardEdge}`,
            borderRadius: 2,
          }}
        />

        {/* Crisp paperclipped white cardstock confirmation */}
        <div
          style={{
            position: "relative",
            backgroundColor: COLORS.cardWhite,
            border: `1px solid ${COLORS.cardEdge}`,
            borderRadius: 2,
            padding: "40px 22px 28px 24px",
            boxShadow: "0 12px 28px rgba(31, 29, 27, 0.12)",
          }}
        >
          <HorizontalPaperclip
            style={{
              position: "absolute",
              left: -14,
              top: 12,
            }}
          />

          <MascotOtterSticker
            size={56}
            style={{
              position: "absolute",
              right: 16,
              top: 14,
            }}
          />

          <div
            style={{
              fontFamily: FONT.typewriter,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: COLORS.inkSoft,
            }}
          >
            {justAnswered ? "filed · confirmed" : "filed · it's a plan"}
          </div>

          <h1
            style={{
              margin: "8px 0 0",
              fontFamily: FONT.script,
              fontWeight: 700,
              fontSize: "clamp(42px, 11vw, 52px)",
              lineHeight: 0.96,
              color: COLORS.crimson,
            }}
          >
            see you then
          </h1>

          {when && (
            <div
              style={{
                marginTop: 20,
                padding: "14px 0",
                borderTop: `1px solid ${COLORS.hairline}`,
                borderBottom: `1px solid ${COLORS.hairline}`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT.typewriter,
                  fontWeight: 700,
                  fontSize: 15,
                  color: COLORS.ink,
                }}
              >
                {when.weekday}, {when.date}
              </div>
              <div
                style={{
                  marginTop: 3,
                  fontFamily: FONT.typewriter,
                  fontWeight: 700,
                  fontSize: 14,
                  color: COLORS.crimson,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {when.time}
              </div>
              <div
                style={{
                  marginTop: 3,
                  fontFamily: FONT.typewriter,
                  fontSize: 11,
                  color: COLORS.inkSoft,
                }}
              >
                {tz}
              </div>
            </div>
          )}

          {/* Plan summary: all Stops with safe Map links, or single-place details */}
          {stops.length > 0 ? (
            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 11 }}>
              {stops.map((stop, idx) => {
                const mapHref = safeHttpUrl(stop.mapUrl);
                return (
                  <div
                    key={`${stop.title}-${idx}`}
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 10,
                      fontFamily: FONT.typewriter,
                      fontSize: 12.5,
                      lineHeight: 1.5,
                    }}
                  >
                    <span style={{ color: COLORS.slateBlueDeep, fontWeight: 700, flexShrink: 0 }}>
                      {two(idx + 1)}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontWeight: 700, color: COLORS.ink }}>{stop.title}</strong>
                      {stop.time && <span style={{ color: COLORS.inkSoft }}> · {stop.time}</span>}
                      {stop.place && (
                        <div style={{ color: COLORS.inkSoft, fontSize: 12 }}>{stop.place}</div>
                      )}
                    </div>
                    {mapHref && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sf-focus"
                        style={{
                          color: COLORS.crimson,
                          fontWeight: 700,
                          textDecoration: "underline",
                          textUnderlineOffset: 3,
                          flexShrink: 0,
                        }}
                      >
                        Map ↗
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            singleHeadline && (
              <div style={{ marginTop: 18, fontFamily: FONT.typewriter, fontSize: 13 }}>
                <strong style={{ fontWeight: 700, color: COLORS.ink }}>{singleHeadline}</strong>
                {plan.activity && plan.place && (
                  <div style={{ marginTop: 3, color: COLORS.inkSoft }}>{plan.place}</div>
                )}
                {singleMap && (
                  <a
                    href={singleMap}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sf-focus"
                    style={{
                      display: "inline-block",
                      marginTop: 6,
                      color: COLORS.crimson,
                      fontWeight: 700,
                      textDecoration: "underline",
                      textUnderlineOffset: 3,
                    }}
                  >
                    Map ↗
                  </a>
                )}
              </div>
            )
          )}

          {(plan.dressCode || plan.notes) && (
            <div
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTop: `1px solid ${COLORS.hairline}`,
                fontFamily: FONT.typewriter,
                fontSize: 12,
                lineHeight: 1.55,
                color: COLORS.inkSoft,
              }}
            >
              {plan.dressCode && (
                <div>
                  Wear : <strong style={{ color: COLORS.ink }}>{plan.dressCode}</strong>
                </div>
              )}
              {plan.notes && <div style={{ marginTop: plan.dressCode ? 4 : 0 }}>Note : {plan.notes}</div>}
            </div>
          )}

          {answer.note && (
            <p
              style={{
                margin: "18px 0 0",
                fontFamily: FONT.script,
                fontWeight: 600,
                fontSize: 24,
                lineHeight: 1.18,
                color: COLORS.inkSoft,
                whiteSpace: "pre-line",
              }}
            >
              &ldquo;{answer.note}&rdquo;
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Calm editorial stationery screen when the Recipient chooses Maybe later. */
export function MaybeLaterScreen({ justAnswered }: { justAnswered: boolean }) {
  return (
    <div
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.linen,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "42px 20px",
      }}
    >
      <div
        className="sf-rise"
        style={{
          width: "min(380px, 100%)",
          position: "relative",
          backgroundColor: COLORS.cardWhite,
          border: `1px solid ${COLORS.cardEdge}`,
          borderRadius: 2,
          padding: "40px 24px 28px 24px",
          boxShadow: "0 12px 28px rgba(31, 29, 27, 0.1)",
          textAlign: "left",
        }}
      >
        <HorizontalPaperclip
          style={{
            position: "absolute",
            left: -14,
            top: 12,
          }}
        />
        <div
          style={{
            fontFamily: FONT.typewriter,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
          }}
        >
          {justAnswered ? "answer sent" : "your answer"}
        </div>
        <h1
          style={{
            margin: "8px 0 0",
            fontFamily: FONT.script,
            fontWeight: 700,
            fontSize: "clamp(38px, 10vw, 46px)",
            lineHeight: 0.98,
            color: COLORS.crimson,
          }}
        >
          maybe later
        </h1>
        <p
          style={{
            margin: "12px 0 0",
            fontFamily: FONT.typewriter,
            fontSize: 13,
            lineHeight: 1.6,
            color: COLORS.inkSoft,
          }}
        >
          thanks for letting me know.
        </p>
      </div>
    </div>
  );
}
