"use client";

import type { Plan, PublicAnswer } from "../../types";
import { formatInZone, timezoneLabel } from "../shared/format";
import { GRAIN } from "../shared/paper";
import { Rosebud, WaxSeal } from "./ornaments";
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
        backgroundColor: COLORS.blushTable,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div
        className="ln-rise"
        style={{
          width: "min(408px, 100%)",
          backgroundColor: "#fcf8f1",
          backgroundImage: GRAIN,
          border: "1px solid rgba(94, 21, 29, 0.14)",
          borderRadius: 3,
          padding: "34px 24px 32px",
          boxShadow: "0 18px 40px rgba(67, 13, 19, 0.14)",
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <WaxSeal size={54} />
        </div>

        <div
          style={{
            fontFamily: "var(--ln-print)",
            fontSize: 10.5,
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: COLORS.inkSoft,
          }}
        >
          {justAnswered ? "sealed · 02.14" : "it's a plan · 02.14"}
        </div>

        <h1
          style={{
            margin: "10px 0 0",
            fontFamily: "var(--ln-hand)",
            fontWeight: 700,
            fontSize: "clamp(44px, 11vw, 56px)",
            lineHeight: 0.96,
            letterSpacing: "-0.01em",
            color: COLORS.burgundyDeep,
          }}
        >
          see you then
        </h1>

        {when && (
          <div
            style={{
              marginTop: 22,
              padding: "16px 12px",
              borderTop: "1px solid rgba(94, 21, 29, 0.14)",
              borderBottom: "1px solid rgba(94, 21, 29, 0.14)",
            }}
          >
            <div style={{ fontFamily: "var(--ln-hand)", fontWeight: 700, fontSize: 28, lineHeight: 1.1, color: COLORS.burgundyDeep }}>
              {when.weekday}, {when.date}
            </div>
            <div
              style={{
                marginTop: 4,
                fontFamily: "var(--ln-print)",
                fontSize: 15,
                fontWeight: 600,
                letterSpacing: "0.04em",
                fontVariantNumeric: "tabular-nums",
                color: COLORS.burgundyBright,
              }}
            >
              {when.time}
            </div>
            <div style={{ marginTop: 4, fontFamily: "var(--ln-print)", fontSize: 11, letterSpacing: "0.06em", color: COLORS.inkSoft }}>
              {tz}
            </div>
          </div>
        )}

        {headline && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontFamily: "var(--ln-hand)", fontWeight: 700, fontSize: 29, lineHeight: 1.1, color: COLORS.ink }}>{headline}</div>
            {place && (
              <div style={{ marginTop: 5, fontFamily: "var(--ln-print)", fontSize: 13.5, fontWeight: 500, color: COLORS.inkSoft }}>
                {place}
              </div>
            )}
            {plan.mapUrl && (
              <a
                href={plan.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ln-focus-light"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 12,
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: "1px solid rgba(163, 13, 23, 0.28)",
                  fontFamily: "var(--ln-print)",
                  fontSize: 11.5,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: COLORS.burgundyBright,
                  textDecoration: "none",
                }}
              >
                <span>open in maps</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}

        {answer.note && (
          <p
            style={{
              marginTop: 22,
              fontFamily: "var(--ln-hand)",
              fontWeight: 500,
              fontSize: 25,
              lineHeight: 1.2,
              color: COLORS.inkSoft,
              whiteSpace: "pre-line",
            }}
          >
            &ldquo;{answer.note}&rdquo;
          </p>
        )}
      </div>
    </div>
  );
}

/** Quiet screen shown when the Recipient picks Maybe later. */
export function MaybeLaterScreen({ justAnswered }: { justAnswered: boolean }) {
  return (
    <div
      style={{
        minHeight: "100svh",
        width: "100%",
        backgroundColor: COLORS.blushTable,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div
        className="ln-rise"
        style={{
          width: "min(392px, 100%)",
          backgroundColor: "#fcf8f1",
          backgroundImage: GRAIN,
          border: "1px solid rgba(94, 21, 29, 0.14)",
          borderRadius: 3,
          padding: "36px 24px 34px",
          boxShadow: "0 18px 40px rgba(67, 13, 19, 0.14)",
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
          <Rosebud width={84} />
        </div>
        <div
          style={{
            fontFamily: "var(--ln-print)",
            fontSize: 10.5,
            fontWeight: 600,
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
            fontFamily: "var(--ln-hand)",
            fontWeight: 700,
            fontSize: "clamp(36px, 9.5vw, 46px)",
            lineHeight: 0.98,
            letterSpacing: "-0.01em",
            color: COLORS.burgundyDeep,
          }}
        >
          maybe another time
        </h1>
        <p style={{ margin: "12px 0 0", fontFamily: "var(--ln-print)", fontSize: 13.5, lineHeight: 1.6, color: COLORS.inkSoft }}>
          thanks for letting me know.
        </p>
      </div>
    </div>
  );
}
