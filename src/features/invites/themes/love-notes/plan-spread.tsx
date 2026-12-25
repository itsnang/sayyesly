"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { Rosebud, ScallopedStampFrame, VinylSleeve } from "./ornaments";
import { COLORS } from "./palette";

/**
 * Middle section: deep burgundy vinyl ribbon (only if a Song is attached),
 * followed by the Plan and scalloped postage-stamp photos on the main paper.
 */
export function PlanSpread({ invite }: { invite: PublicInvite }) {
  const { plan, song } = invite;
  const hasMultipleStops = plan.stops.length > 1;
  const hasSingleDetails = Boolean(
    plan.activity || plan.place || plan.dressCode || plan.notes || plan.mapUrl || plan.photos.length > 0,
  );

  return (
    <section style={{ marginTop: 48 }}>
      {/* Burgundy vinyl ribbon — only rendered when a Song is actually attached */}
      {song && (
        <div
          style={{
            marginBottom: 48,
            padding: "22px 20px",
            borderRadius: 6,
            backgroundColor: COLORS.burgundy,
            backgroundImage: `${GRAIN}, linear-gradient(155deg, #7e1523 0%, ${COLORS.burgundyDeep} 100%)`,
            color: COLORS.creamText,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            boxShadow: "0 12px 28px rgba(74, 14, 22, 0.2)",
          }}
        >
          <VinylSleeve coverUrl={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`} size={78} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "var(--ln-print)", fontSize: 10, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.blushText }}>
              this reminds me of
            </div>
            <div style={{ fontFamily: "var(--ln-marker)", fontSize: 30, lineHeight: 1.05, color: COLORS.creamText }}>
              you
            </div>
            <a
              href={song.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 6,
                fontFamily: "var(--ln-pen)",
                fontSize: 21,
                color: COLORS.blushText,
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              listen on YouTube ↗
            </a>
          </div>
        </div>
      )}

      {hasMultipleStops ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {plan.title && (
            <div style={{ textAlign: "center", fontFamily: "var(--ln-print)", fontSize: 10.5, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.inkSoft }}>
              {plan.title}
            </div>
          )}
          {plan.stops.map((stop, idx) => (
            <div key={`${stop.title}-${idx}`}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                <h2 style={{ margin: 0, fontFamily: "var(--ln-marker)", fontWeight: 400, fontSize: 26, color: COLORS.burgundyDeep }}>
                  {stop.title}
                </h2>
                {stop.time && (
                  <span style={{ fontFamily: "var(--ln-print)", fontSize: 11, letterSpacing: "0.08em", color: COLORS.inkSoft }}>
                    {stop.time}
                  </span>
                )}
              </div>
              {stop.description && (
                <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-pen)", fontSize: 23, lineHeight: 1.25, color: COLORS.inkSoft }}>
                  {stop.description}
                </p>
              )}
              {(stop.place || stop.mapUrl) && (
                <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: "4px 12px" }}>
                  {stop.place && <span style={{ fontFamily: "var(--ln-pen)", fontSize: 22, color: COLORS.burgundy }}>{stop.place}</span>}
                  {stop.mapUrl && (
                    <a href={stop.mapUrl} target="_blank" rel="noopener noreferrer" style={{ fontFamily: "var(--ln-pen)", fontSize: 22, color: COLORS.burgundyBright, textDecoration: "underline", textUnderlineOffset: 3 }}>
                      → open map
                    </a>
                  )}
                </div>
              )}
              {stop.photos.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: stop.photos.length === 1 ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: 14, marginTop: 12 }}>
                  {stop.photos.slice(0, 2).map((photo, pIdx) => (
                    <ScallopedStampFrame key={pIdx} caption={photo.caption || undefined} style={{ transform: pIdx % 2 === 0 ? "rotate(-1.4deg)" : "rotate(1.4deg)" }}>
                      <img src={photo.url} alt={photo.alt || stop.title} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }} />
                    </ScallopedStampFrame>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : hasSingleDetails ? (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--ln-print)", fontSize: 10.5, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: COLORS.inkSoft }}>
            the plan
          </div>

          {(plan.activity || plan.place) && (
            <h2 style={{ margin: "8px 0 0", fontFamily: "var(--ln-marker)", fontWeight: 400, fontSize: "clamp(28px, 8vw, 36px)", lineHeight: 1.12, color: COLORS.burgundyDeep }}>
              {plan.activity || plan.place}
            </h2>
          )}

          {plan.activity && plan.place && (
            <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-pen)", fontSize: 25, color: COLORS.burgundyBright }}>{plan.place}</p>
          )}

          {plan.mapUrl && (
            <a
              href={plan.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 6,
                fontFamily: "var(--ln-pen)",
                fontSize: 23,
                color: COLORS.burgundy,
                textDecoration: "underline",
                textUnderlineOffset: 4,
              }}
            >
              → find it on the map
            </a>
          )}

          {plan.photos.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: plan.photos.length === 1 ? "minmax(0, 260px)" : "repeat(2, minmax(0, 1fr))",
                justifyContent: "center",
                gap: 16,
                marginTop: 26,
                alignItems: "start",
              }}
            >
              {plan.photos.slice(0, 3).map((photo, idx) => (
                <ScallopedStampFrame
                  key={idx}
                  caption={photo.caption || undefined}
                  style={{
                    transform: idx === 0 ? "rotate(-2deg)" : idx === 1 ? "rotate(2deg) translateY(8px)" : "rotate(-1deg)",
                    gridColumn: plan.photos.length === 3 && idx === 2 ? "1 / -1" : undefined,
                    maxWidth: plan.photos.length === 3 && idx === 2 ? 230 : undefined,
                    marginInline: plan.photos.length === 3 && idx === 2 ? "auto" : undefined,
                  }}
                >
                  <img src={photo.url} alt={photo.alt || "plan photo"} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }} />
                </ScallopedStampFrame>
              ))}
            </div>
          )}

          {(plan.dressCode || plan.notes) && (
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 4, fontFamily: "var(--ln-pen)", fontSize: 23, lineHeight: 1.25, color: COLORS.inkSoft }}>
              {plan.dressCode && <div>wear: {plan.dressCode}</div>}
              {plan.notes && <div style={{ whiteSpace: "pre-line" }}>{plan.notes}</div>}
            </div>
          )}
        </div>
      ) : null}

      <div style={{ display: "flex", justifyContent: "center", marginTop: 48 }}>
        <Rosebud width={54} />
      </div>
    </section>
  );
}
