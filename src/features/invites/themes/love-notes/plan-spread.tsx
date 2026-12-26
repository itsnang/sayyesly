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
      {/* Ref #3 iconic header: Space Grotesk tracked uppercase + bold Caveat "You" */}
      <div style={{ textAlign: "center" }}>
        <span
          style={{
            fontFamily: "var(--ln-print)",
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: COLORS.cream,
          }}
        >
          THIS REMINDS ME OF{" "}
        </span>
        <span
          style={{
            fontFamily: "var(--ln-hand)",
            fontWeight: 700,
            fontSize: 46,
            lineHeight: 0.78,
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
            <div
              style={{
                fontFamily: "var(--ln-marker)",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: COLORS.goldCream,
              }}
            >
              ♪ playing for you
            </div>
            <p
              style={{
                margin: "4px 0 0",
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: 28,
                lineHeight: 1.05,
                color: COLORS.cream,
              }}
            >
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
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.02em",
                color: "rgba(250, 244, 236, 0.78)",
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
            <div
              style={{
                textAlign: "center",
                fontFamily: "var(--ln-marker)",
                fontSize: 11.5,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: COLORS.goldCream,
              }}
            >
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
                <h2
                  style={{
                    margin: 0,
                    fontFamily: "var(--ln-hand)",
                    fontSize: 26,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    color: COLORS.cream,
                    display: "flex",
                    alignItems: "baseline",
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--ln-marker)",
                      fontWeight: 400,
                      fontSize: 13,
                      letterSpacing: "0.08em",
                      color: COLORS.goldCream,
                    }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{stop.title}</span>
                </h2>
                {stop.time && (
                  <span
                    style={{
                      fontFamily: "var(--ln-print)",
                      fontSize: 11.5,
                      fontWeight: 500,
                      letterSpacing: "0.04em",
                      fontVariantNumeric: "tabular-nums",
                      color: COLORS.goldCream,
                    }}
                  >
                    {stop.time}
                  </span>
                )}
              </div>
              {stop.description && (
                <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-print)", fontSize: 13, lineHeight: 1.54, color: "rgba(250, 244, 236, 0.82)" }}>
                  {stop.description}
                </p>
              )}
              {(stop.place || stop.mapUrl) && (
                <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 12.5, fontFamily: "var(--ln-print)" }}>
                  {stop.place && <span style={{ color: COLORS.goldCream }}>{stop.place}</span>}
                  {stop.mapUrl && (
                    <a href={stop.mapUrl} target="_blank" rel="noopener noreferrer" style={{ color: COLORS.cream, textDecoration: "underline", textUnderlineOffset: 3 }}>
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
          <div
            style={{
              fontFamily: "var(--ln-marker)",
              fontSize: 11.5,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: COLORS.goldCream,
            }}
          >
            the plan
          </div>

          {(plan.activity || plan.place) && (
            <h2
              style={{
                margin: "6px 0 0",
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: "clamp(32px, 8.8vw, 40px)",
                lineHeight: 1.04,
                letterSpacing: "-0.01em",
                color: COLORS.cream,
              }}
            >
              {plan.activity || plan.place}
            </h2>
          )}

          {plan.activity && plan.place && (
            <p
              style={{
                margin: "6px 0 0",
                fontFamily: "var(--ln-marker)",
                fontSize: 15,
                letterSpacing: "0.03em",
                color: COLORS.goldCream,
              }}
            >
              {plan.place}
            </p>
          )}

          {plan.mapUrl && (
            <a
              href={plan.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 8,
                fontFamily: "var(--ln-print)",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.03em",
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
