"use client";

import type { Plan, PublicAnswer } from "../../types";
import { formatInZone, timezoneLabel } from "../shared/format";
import { CatMood, ReactiveCupidCat } from "./cat-illustration";
import { CupidSquiggle, TapeStrip, WobbleFilter, WobblyBorder } from "./ornaments";
import { COLORS } from "./palette";

type DoneScreenProps = {
  answer: PublicAnswer;
  plan: Plan;
  timezone: string;
};

/** Confirmed Valentine keepsake ending shown right after Yes and on every later visit. */
export function DoneScreen({ answer, plan, timezone }: DoneScreenProps) {
  const when = answer.startsAt ? formatInZone(answer.startsAt, timezone) : null;
  const tzLabel = answer.startsAt ? timezoneLabel(timezone, new Date(answer.startsAt)) : timezoneLabel(timezone);

  return (
    <>
      <WobbleFilter />
      <div
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "36px 22px",
        }}
      >
        <div style={{ textAlign: "center", width: "min(460px, 100%)" }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <ReactiveCupidCat src={null} mood={CatMood.Joy} width="min(214px, 54vw)" />
          </div>

          <h1
            style={{
              fontFamily: "var(--vk-hand)",
              fontWeight: 700,
              fontSize: "clamp(44px, 9.5vw, 66px)",
              lineHeight: 1.08,
              color: COLORS.ink,
              marginTop: 14,
              marginBottom: 0,
              animation: "vk-settle 0.45s 0.1s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            it&apos;s a{" "}
            <span style={{ position: "relative", whiteSpace: "nowrap", color: COLORS.accent }}>
              date
              <CupidSquiggle bottom={-12} height={13} />
            </span>{" "}
            ♥
          </h1>

          {/* Rose-cream Valentine keepsake postcard */}
          <div
            style={{
              position: "relative",
              background: COLORS.postcard,
              borderRadius: 14,
              padding: "24px 26px 26px",
              marginTop: 30,
              animation: "vk-settle 0.45s 0.2s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            <WobblyBorder color={COLORS.line} radius={14} shadow="4px 5px 0 rgba(154, 39, 65, 0.15)" />

            <div
              style={{
                fontSize: 10.5,
                textTransform: "uppercase",
                letterSpacing: "0.16em",
                color: COLORS.inkSoft,
                fontFamily: "var(--vk-print)",
                fontWeight: 600,
                marginBottom: 12,
              }}
            >
              valentine confirmed ♥
            </div>

            {(plan.activity ?? plan.place) && (
              <div
                style={{
                  fontFamily: "var(--vk-hand)",
                  fontWeight: 700,
                  fontSize: 32,
                  color: COLORS.accent,
                  lineHeight: 1.08,
                }}
              >
                {plan.activity ?? plan.place}
              </div>
            )}
            {plan.activity && plan.place && (
              <div style={{ marginTop: 6, fontFamily: "var(--vk-hand)", fontSize: 20, color: COLORS.inkSoft }}>
                {plan.place}
              </div>
            )}

            {when && (
              <div style={{ marginTop: 12 }}>
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    justifyContent: "center",
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontFamily: "var(--vk-hand)", fontWeight: 600, fontSize: 24, color: COLORS.ink }}>
                    {when.weekdayShort.toLowerCase()} {when.date.toLowerCase()}
                  </span>
                  <span style={{ color: COLORS.inkFaint, fontSize: 18 }}>·</span>
                  <span style={{ fontFamily: "var(--vk-hand)", fontWeight: 600, fontSize: 24, color: COLORS.ink }}>
                    {when.time.toLowerCase()}
                  </span>
                </div>
                <div style={{ marginTop: 4, fontFamily: "var(--vk-print)", fontSize: 11.5, color: COLORS.inkSoft }}>
                  {tzLabel}
                </div>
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
                  fontFamily: "var(--vk-marker)",
                  fontSize: 13.5,
                  color: COLORS.accent,
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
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
                  borderTop: `1.5px dashed ${COLORS.border}`,
                  fontFamily: "var(--vk-hand)",
                  fontSize: 18,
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
                position: "relative",
                background: COLORS.paper2,
                border: `1.5px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: "16px 20px",
                marginTop: 20,
                textAlign: "left",
                animation: "vk-settle 0.45s 0.28s cubic-bezier(.2,.9,.3,1.2) both",
              }}
            >
              <TapeStrip
                width={64}
                height={16}
                style={{ position: "absolute", top: -8, right: 20, transform: "rotate(3deg)" }}
              />
              <div
                style={{
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  color: COLORS.inkSoft,
                  fontFamily: "var(--vk-print)",
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                your note
              </div>
              <div style={{ fontFamily: "var(--vk-hand)", fontSize: 19, color: COLORS.ink, lineHeight: 1.45 }}>
                &ldquo;{answer.note}&rdquo;
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: 24,
              fontSize: 14,
              color: COLORS.inkSoft,
              fontFamily: "var(--vk-marker)",
              animation: "vk-settle 0.45s 0.36s cubic-bezier(.2,.9,.3,1.2) both",
            }}
          >
            cupid&apos;s job here is done ♥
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
        minHeight: "100svh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "36px 24px",
      }}
    >
      <div style={{ textAlign: "center", width: "min(440px, 100%)", animation: "vk-settle 0.45s cubic-bezier(.2,.9,.3,1.2) both" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <ReactiveCupidCat src={null} mood={CatMood.Wave} width="min(188px, 46vw)" showArrow={false} />
        </div>
        <h1
          style={{
            fontFamily: "var(--vk-hand)",
            fontWeight: 700,
            fontSize: "clamp(38px, 8.5vw, 54px)",
            lineHeight: 1.1,
            color: COLORS.ink,
            marginTop: 18,
            marginBottom: 0,
          }}
        >
          that&apos;s okay ♡
        </h1>
        <p style={{ marginTop: 14, fontFamily: "var(--vk-hand)", fontSize: 22, lineHeight: 1.4, color: COLORS.inkSoft }}>
          thanks for being honest — wishing you the sweetest valentine&apos;s, and the kitten will keep the bouquet ready whenever you&apos;re free.
        </p>
        <p style={{ marginTop: 22, fontSize: 13, color: COLORS.inkFaint, fontFamily: "var(--vk-marker)" }}>
          answer sent · no hard feelings ♡
        </p>
      </div>
    </div>
  );
}
