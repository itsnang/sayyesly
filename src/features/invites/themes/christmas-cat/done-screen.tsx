"use client";

import type { Plan, PublicAnswer } from "../../types";
import { formatInZone } from "../shared/format";
import { CatMood, ReactiveChristmasCat } from "./cat-illustration";
import { COLORS } from "./palette";
import { HollySquiggle, WobbleFilter } from "./snowfall";

type DoneScreenProps = {
  answer: PublicAnswer;
  plan: Plan;
  timezone: string;
};

/** Confirmed holiday ending shown right after Yes and on every later visit. */
export function DoneScreen({ answer, plan, timezone }: DoneScreenProps) {
  const when = answer.startsAt ? formatInZone(answer.startsAt, timezone) : null;

  return (
    <>
      <WobbleFilter />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "30px",
        }}
      >
        <div style={{ textAlign: "center", width: "min(480px, 100%)" }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <ReactiveChristmasCat src={null} mood={CatMood.Joy} width="min(214px, 54vw)" />
          </div>

          <h1
            style={{
              fontFamily: "var(--hand)",
              fontWeight: 700,
              fontSize: "clamp(44px, 9.5vw, 68px)",
              lineHeight: 1.1,
              color: COLORS.ink,
              marginTop: 14,
              animation: "xcat-settle 0.45s 0.1s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            see you{" "}
            <span style={{ position: "relative", whiteSpace: "nowrap", color: COLORS.accent }}>
              then
              <HollySquiggle bottom={-12} height={13} />
            </span>
            !
          </h1>

          <div
            style={{
              background: COLORS.paper2,
              borderRadius: 16,
              padding: "22px 28px 26px",
              marginTop: 30,
              animation: "xcat-settle 0.45s 0.22s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: COLORS.inkSoft,
                fontFamily: "var(--marker)",
                marginBottom: 12,
              }}
            >
              it&apos;s a plan ✓
            </div>
            {(plan.activity ?? plan.place) && (
              <div style={{ fontFamily: "var(--hand)", fontWeight: 700, fontSize: 30, color: COLORS.accent, lineHeight: 1.08 }}>
                {plan.activity ?? plan.place}
              </div>
            )}
            {plan.activity && plan.place && (
              <div style={{ marginTop: 6, fontFamily: "var(--hand)", fontSize: 19, color: COLORS.inkSoft }}>{plan.place}</div>
            )}
            {when && (
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 10,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontFamily: "var(--hand)", fontSize: 22, color: COLORS.ink }}>
                  {when.weekdayShort.toLowerCase()} {when.date.toLowerCase()}
                </span>
                <span style={{ color: COLORS.inkFaint, fontSize: 18 }}>·</span>
                <span style={{ fontFamily: "var(--hand)", fontSize: 22, color: COLORS.ink }}>{when.time.toLowerCase()}</span>
              </div>
            )}
            {plan.mapUrl && (
              <a
                href={plan.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: 14,
                  fontFamily: "var(--marker)",
                  fontSize: 13,
                  color: COLORS.accent2,
                  textDecoration: "none",
                  letterSpacing: "0.04em",
                }}
              >
                open in maps ↗
              </a>
            )}
            {(plan.dressCode || plan.notes) && (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: `1.5px dashed ${COLORS.line}`,
                  fontFamily: "var(--hand)",
                  fontSize: 17,
                  color: COLORS.inkSoft,
                  lineHeight: 1.45,
                }}
              >
                {plan.dressCode && <div>wear: {plan.dressCode}</div>}
                {plan.notes && <div style={{ whiteSpace: "pre-line" }}>{plan.notes}</div>}
              </div>
            )}
          </div>

          {answer.note && (
            <div
              style={{
                background: COLORS.paper2,
                borderRadius: 12,
                padding: "14px 20px",
                marginTop: 18,
                textAlign: "left",
                animation: "xcat-settle 0.45s 0.3s cubic-bezier(.2,.9,.3,1.2) both",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: "0.12em",
                  color: COLORS.inkSoft,
                  fontFamily: "var(--marker)",
                  marginBottom: 6,
                }}
              >
                your note
              </div>
              <div style={{ fontFamily: "var(--hand)", fontSize: 17, color: COLORS.ink, lineHeight: 1.45 }}>
                &ldquo;{answer.note}&rdquo;
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: 24,
              fontSize: 14,
              color: COLORS.inkFaint,
              fontFamily: "var(--marker)",
              animation: "xcat-settle 0.45s 0.38s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            see you soon — bring a warm coat ✦
          </div>
        </div>
      </div>
    </>
  );
}

/** Gentle, guilt-free screen shown after "maybe later". */
export function MaybeLaterScreen() {
  return (
    <div
      style={{
        position: "relative",
        zIndex: 2,
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "30px",
      }}
    >
      <div style={{ textAlign: "center", width: "min(440px, 100%)", animation: "xcat-settle 0.45s cubic-bezier(.2,.9,.3,1.2) both" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <ReactiveChristmasCat src={null} mood={CatMood.Wave} width="min(188px, 46vw)" />
        </div>
        <h1
          style={{
            fontFamily: "var(--hand)",
            fontWeight: 700,
            fontSize: "clamp(36px, 8.5vw, 54px)",
            lineHeight: 1.1,
            color: COLORS.ink,
            marginTop: 18,
          }}
        >
          that&apos;s okay ✦
        </h1>
        <p style={{ marginTop: 14, fontFamily: "var(--hand)", fontSize: 21, lineHeight: 1.4, color: COLORS.inkSoft }}>
          thanks for being honest — wishing you the coziest holiday, and the invite stays warm whenever you&apos;re ready.
        </p>
        <p style={{ marginTop: 22, fontSize: 13, color: COLORS.inkFaint, fontFamily: "var(--marker)" }}>
          answer sent · no hard feelings ✦
        </p>
      </div>
    </div>
  );
}
