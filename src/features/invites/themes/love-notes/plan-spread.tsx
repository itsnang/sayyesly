"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { ScallopedStampFrame, VinylSleeve } from "./ornaments";
import { COLORS } from "./palette";

/**
 * Artifact 2 — Faithful recreation of Ref #3 (middle-right + bottom-left) & Ref #5 (vinyl):
 * Deep oxblood "THIS REMINDS ME OF You" panel with vinyl sleeve + Plan details,
 * paired with a scalloped cream postage-stamp photo frame & peeking cat silhouette.
 */
export function PlanSpread({ invite }: { invite: PublicInvite }) {
  const { plan, song } = invite;
  const hasMultipleStops = plan.stops.length > 1;
  const hasSingleDetails = Boolean(
    plan.activity || plan.place || plan.dressCode || plan.notes || plan.mapUrl || plan.photos.length > 0,
  );

  return (
    <article
      style={{
        position: "relative",
        backgroundColor: COLORS.oxblood,
        backgroundImage: `${GRAIN}, linear-gradient(160deg, #691821 0%, ${COLORS.oxblood} 55%, ${COLORS.oxbloodDark} 100%)`,
        color: COLORS.cream,
        borderRadius: 3,
        padding: "26px 22px 30px",
        boxShadow: "0 20px 44px rgba(14, 2, 4, 0.55)",
      }}
    >
      {/* Ref #3 iconic header: THIS REMINDS ME OF You */}
      <div style={{ textAlign: "center" }}>
        <span
          style={{
            fontFamily: "var(--ln-editorial)",
            fontSize: 15,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: COLORS.cream,
          }}
        >
          THIS REMINDS ME OF{" "}
        </span>
        <span
          style={{
            fontFamily: "var(--ln-pen)",
            fontSize: 42,
            lineHeight: 0.75,
            color: COLORS.goldCream,
          }}
        >
          You
        </span>
      </div>

      {/* Song card with peeking spinning vinyl record (Ref #3 + Ref #5) */}
      {song && (
        <div
          style={{
            marginTop: 20,
            padding: "14px 16px",
            background: "rgba(38, 6, 10, 0.42)",
            border: "1px solid rgba(250, 244, 236, 0.16)",
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <VinylSleeve coverUrl={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`} size={76} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "var(--ln-print)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.goldCream }}>
              ♪ playing for you
            </div>
            <p style={{ margin: "4px 0 0", fontFamily: "var(--ln-pen)", fontSize: 25, lineHeight: 1.12, color: COLORS.cream }}>
              our song
            </p>
            <a
              href={song.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 4,
                fontFamily: "var(--ln-print)",
                fontSize: 11.5,
                color: "rgba(250, 244, 236, 0.75)",
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              listen on YouTube ↗
            </a>
          </div>
        </div>
      )}

      {/* Plan details + Ref #3 scalloped postage-stamp frames with peeking cat */}
      {hasMultipleStops ? (
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 18 }}>
          {plan.title && (
            <div style={{ textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.goldCream }}>
              {plan.title}
            </div>
          )}
          {plan.stops.map((stop, idx) => (
            <div
              key={`${stop.title}-${idx}`}
              style={{
                padding: "14px 15px",
                background: "rgba(38, 6, 10, 0.32)",
                border: "1px solid rgba(250, 244, 236, 0.14)",
                borderRadius: 4,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <h2 style={{ margin: 0, fontFamily: "var(--ln-editorial)", fontSize: 20, fontWeight: 600, color: COLORS.cream }}>
                  {String(idx + 1).padStart(2, "0")} · {stop.title}
                </h2>
                {stop.time && <span style={{ fontFamily: "var(--ln-print)", fontSize: 11, color: COLORS.goldCream }}>{stop.time}</span>}
              </div>
              {stop.description && (
                <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-print)", fontSize: 13, lineHeight: 1.48, color: "rgba(250, 244, 236, 0.8)" }}>
                  {stop.description}
                </p>
              )}
              {(stop.place || stop.mapUrl) && (
                <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 12.5 }}>
                  {stop.place && <span style={{ color: COLORS.goldCream }}>{stop.place}</span>}
                  {stop.mapUrl && (
                    <a href={stop.mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: COLORS.cream, textDecoration: "underline" }}>
                      open map ↗
                    </a>
                  )}
                </div>
              )}
              {stop.photos.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: stop.photos.length === 1 ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: 12, marginTop: 12 }}>
                  {stop.photos.slice(0, 2).map((photo, pIdx) => (
                    <ScallopedStampFrame key={pIdx} caption={photo.caption || undefined} withCat={idx === plan.stops.length - 1 && pIdx === stop.photos.length - 1}>
                      <img src={photo.url} alt={photo.alt || stop.title} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }} />
                    </ScallopedStampFrame>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : hasSingleDetails ? (
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <div style={{ fontFamily: "var(--ln-print)", fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: COLORS.goldCream }}>
            the plan
          </div>

          {(plan.activity || plan.place) && (
            <h2 style={{ margin: "6px 0 0", fontFamily: "var(--ln-editorial)", fontWeight: 500, fontSize: "clamp(26px, 7.2vw, 32px)", lineHeight: 1.15, color: COLORS.cream }}>
              {plan.activity || plan.place}
            </h2>
          )}

          {plan.activity && plan.place && (
            <p style={{ margin: "5px 0 0", fontFamily: "var(--ln-pen)", fontSize: 25, color: COLORS.goldCream }}>{plan.place}</p>
          )}

          {plan.mapUrl && (
            <a
              href={plan.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 6,
                fontFamily: "var(--ln-print)",
                fontSize: 12,
                color: COLORS.cream,
                textDecoration: "underline",
                textUnderlineOffset: 4,
              }}
            >
              open in maps ↗
            </a>
          )}

          {plan.photos.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: plan.photos.length === 1 ? "minmax(0, 250px)" : "repeat(2, minmax(0, 1fr))",
                justifyContent: "center",
                gap: 16,
                marginTop: 20,
                alignItems: "start",
              }}
            >
              {plan.photos.slice(0, 3).map((photo, idx) => {
                const isLast = idx === Math.min(plan.photos.length, 3) - 1;
                return (
                  <ScallopedStampFrame
                    key={idx}
                    caption={photo.caption || undefined}
                    withCat={isLast}
                    style={{
                      transform: idx === 0 ? "rotate(-2deg)" : idx === 1 ? "rotate(2deg) translateY(6px)" : "rotate(-1deg)",
                      gridColumn: plan.photos.length === 3 && idx === 2 ? "1 / -1" : undefined,
                      maxWidth: plan.photos.length === 3 && idx === 2 ? 236 : undefined,
                      marginInline: plan.photos.length === 3 && idx === 2 ? "auto" : undefined,
                    }}
                  >
                    <img src={photo.url} alt={photo.alt || "plan photo"} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }} />
                  </ScallopedStampFrame>
                );
              })}
            </div>
          )}

          {(plan.dressCode || plan.notes) && (
            <div style={{ marginTop: 20, fontFamily: "var(--ln-print)", fontSize: 13, lineHeight: 1.5, color: "rgba(250, 244, 236, 0.82)" }}>
              {plan.dressCode && <div>wear: {plan.dressCode}</div>}
              {plan.notes && <div style={{ marginTop: 4, whiteSpace: "pre-line" }}>{plan.notes}</div>}
            </div>
          )}
        </div>
      ) : null}
    </article>
  );
}
