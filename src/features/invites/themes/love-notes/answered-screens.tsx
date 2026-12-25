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
        backgroundColor: COLORS.paper,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div className="ln-rise" style={{ width: "min(400px, 100%)", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <WaxSeal size={54} />
        </div>

        <div style={{ fontFamily: "var(--ln-print)", fontSize: 10.5, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.inkSoft }}>
          {justAnswered ? "sealed" : "it's a plan"}
        </div>

        <h1 style={{ margin: "10px 0 0", fontFamily: "var(--ln-marker)", fontWeight: 400, fontSize: "clamp(36px, 10vw, 46px)", lineHeight: 1.08, color: COLORS.burgundyDeep }}>
          see you then
        </h1>

        {when && (
          <div style={{ marginTop: 24, padding: "18px 16px", borderRadius: 4, background: "#fffdf9", border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontFamily: "var(--ln-marker)", fontSize: 22, color: COLORS.burgundyDeep }}>
              {when.weekday}, {when.date}
            </div>
            <div style={{ marginTop: 4, fontFamily: "var(--ln-print)", fontSize: 15, fontWeight: 600, color: COLORS.burgundyBright }}>
              {when.time}
            </div>
            <div style={{ marginTop: 4, fontFamily: "var(--ln-print)", fontSize: 11, color: COLORS.inkSoft }}>{tz}</div>
          </div>
        )}

        {headline && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontFamily: "var(--ln-marker)", fontSize: 24, color: COLORS.ink }}>{headline}</div>
            {place && <div style={{ marginTop: 4, fontFamily: "var(--ln-pen)", fontSize: 23, color: COLORS.inkSoft }}>{place}</div>}
            {plan.mapUrl && (
              <a
                href={plan.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "inline-block", marginTop: 6, fontFamily: "var(--ln-pen)", fontSize: 22, color: COLORS.burgundyBright, textDecoration: "underline", textUnderlineOffset: 4 }}
              >
                → open in maps
              </a>
            )}
          </div>
        )}

        {answer.note && (
          <p style={{ marginTop: 22, fontFamily: "var(--ln-pen)", fontSize: 24, color: COLORS.inkSoft, whiteSpace: "pre-line" }}>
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
        backgroundColor: COLORS.paper,
        backgroundImage: GRAIN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div className="ln-rise" style={{ width: "min(380px, 100%)", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <Rosebud width={52} />
        </div>
        <div style={{ fontFamily: "var(--ln-print)", fontSize: 10.5, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.inkSoft }}>
          {justAnswered ? "reply sent" : "your reply"}
        </div>
        <h1 style={{ margin: "10px 0 0", fontFamily: "var(--ln-marker)", fontWeight: 400, fontSize: "clamp(30px, 8.5vw, 38px)", color: COLORS.burgundyDeep }}>
          maybe another time
        </h1>
        <p style={{ margin: "12px 0 0", fontFamily: "var(--ln-pen)", fontSize: 24, lineHeight: 1.25, color: COLORS.inkSoft }}>
          thanks for letting me know.
        </p>
      </div>
    </div>
  );
}
