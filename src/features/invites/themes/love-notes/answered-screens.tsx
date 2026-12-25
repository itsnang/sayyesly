"use client";

import type { Plan, PublicAnswer } from "../../types";
import { formatInZone, timezoneLabel } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { Rosebud, SketchHeart, WaxSeal } from "./ornaments";
import { COLORS } from "./palette";

/** Confirmed Valentine's keepsake shown after saying Yes and on every later visit. */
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
  const headline = plan.activity?.trim() || plan.place?.trim() || plan.stops[0]?.title || null;
  const place = plan.activity?.trim() ? plan.place?.trim() || plan.stops[0]?.place || null : null;

  return (
    <div
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.burgundyDeep,
        backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 25%, #6a1723 0%, ${COLORS.burgundyDeep} 72%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "36px 18px",
      }}
    >
      <div
        className="ln-rise"
        style={{
          width: "min(410px, 100%)",
          backgroundColor: COLORS.cream,
          backgroundImage: GRAIN,
          color: COLORS.ink,
          borderRadius: 6,
          padding: "30px 24px 28px",
          textAlign: "center",
          boxShadow: "0 24px 54px rgba(14, 2, 4, 0.55)",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
          <WaxSeal size={58} />
        </div>

        <div
          style={{
            fontFamily: "var(--ln-mono)",
            fontSize: 11,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
          }}
        >
          {justAnswered ? "sealed with a yes" : "it’s a date"}
        </div>

        <h1
          style={{
            margin: "10px 0 0",
            fontFamily: "var(--ln-script)",
            fontWeight: 700,
            fontSize: "clamp(38px, 11vw, 48px)",
            lineHeight: 1.05,
            color: COLORS.burgundyBright,
          }}
        >
          see you then!
        </h1>

        {when && (
          <div
            style={{
              marginTop: 22,
              padding: "16px 14px",
              borderRadius: 8,
              background: "#fffdf9",
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <div style={{ fontFamily: "var(--ln-serif)", fontWeight: 600, fontSize: 22, color: COLORS.burgundyDeep }}>
              {when.weekday}, {when.date}
            </div>
            <div style={{ marginTop: 4, fontFamily: "var(--ln-sans)", fontSize: 18, fontWeight: 600, color: COLORS.burgundyBright }}>
              {when.time}
            </div>
            <div style={{ marginTop: 4, fontFamily: "var(--ln-mono)", fontSize: 11, color: COLORS.inkSoft }}>{tz}</div>
          </div>
        )}

        {headline && (
          <div style={{ marginTop: 18 }}>
            <div style={{ fontFamily: "var(--ln-serif)", fontWeight: 600, fontSize: 23, color: COLORS.ink }}>{headline}</div>
            {place && (
              <div style={{ marginTop: 4, fontFamily: "var(--ln-sans)", fontSize: 14, color: COLORS.inkSoft }}>
                📍 {place}
              </div>
            )}
            {plan.mapUrl && (
              <a
                href={plan.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: 8,
                  fontFamily: "var(--ln-mono)",
                  fontSize: 12,
                  color: COLORS.burgundyBright,
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                open in maps ↗
              </a>
            )}
          </div>
        )}

        {answer.note && (
          <div
            style={{
              marginTop: 20,
              padding: "12px 14px",
              borderRadius: 8,
              background: "rgba(125, 20, 33, 0.06)",
              border: "1px dashed rgba(125, 20, 33, 0.28)",
            }}
          >
            <div style={{ fontFamily: "var(--ln-mono)", fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.inkSoft }}>
              your note
            </div>
            <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-serif)", fontStyle: "italic", fontSize: 18, color: COLORS.ink, whiteSpace: "pre-line" }}>
              &ldquo;{answer.note}&rdquo;
            </p>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginTop: 24 }}>
          <SketchHeart size={18} />
          <span style={{ fontFamily: "var(--ln-mono)", fontSize: 11, letterSpacing: "0.14em", color: COLORS.inkSoft }}>
            LOVE NOTES · 02.14
          </span>
          <SketchHeart size={18} />
        </div>
      </div>
    </div>
  );
}

/** Warm, guilt-free keepsake shown when the Recipient chooses Maybe later. */
export function MaybeLaterScreen({ justAnswered }: { justAnswered: boolean }) {
  return (
    <div
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.blushBg,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "36px 18px",
      }}
    >
      <div
        className="ln-rise"
        style={{
          width: "min(390px, 100%)",
          backgroundColor: COLORS.cream,
          backgroundImage: GRAIN,
          color: COLORS.ink,
          borderRadius: 6,
          padding: "34px 26px",
          textAlign: "center",
          boxShadow: "0 18px 38px rgba(72, 16, 24, 0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
          <Rosebud width={52} />
        </div>
        <div
          style={{
            fontFamily: "var(--ln-mono)",
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
          }}
        >
          {justAnswered ? "reply sent" : "your reply"}
        </div>
        <h1
          style={{
            margin: "10px 0 0",
            fontFamily: "var(--ln-serif)",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: "clamp(30px, 8.5vw, 38px)",
            color: COLORS.burgundyDeep,
          }}
        >
          maybe another time
        </h1>
        <p style={{ margin: "12px 0 0", fontFamily: "var(--ln-sans)", fontSize: 14.5, lineHeight: 1.55, color: COLORS.inkSoft }}>
          Thank you for letting me know — no pressure at all.
        </p>
      </div>
    </div>
  );
}
