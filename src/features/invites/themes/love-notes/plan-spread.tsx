"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { ScallopedStampFrame, SketchHeart, VinylSleeve } from "./ornaments";
import { COLORS } from "./palette";

/**
 * Spread 2: Deep burgundy "THIS REMINDS ME OF You" spread showcasing the
 * attached Song card + Plan details (single place or multi-stop itinerary)
 * framed in scalloped vintage postage stamps.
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
        backgroundColor: COLORS.burgundy,
        backgroundImage: `${GRAIN}, linear-gradient(160deg, #641520 0%, ${COLORS.burgundy} 52%, ${COLORS.burgundyDeep} 100%)`,
        color: COLORS.creamText,
        borderRadius: 4,
        padding: "26px 22px 26px",
        boxShadow: "0 18px 42px rgba(24, 3, 7, 0.48), inset 0 0 0 1px rgba(250, 244, 236, 0.14)",
        overflow: "hidden",
      }}
    >
      {/* Top header: THIS REMINDS ME OF You */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "0 8px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--ln-serif)",
              fontSize: "clamp(16px, 4.4vw, 20px)",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: COLORS.creamText,
            }}
          >
            THIS REMINDS ME OF
          </span>
          <span
            style={{
              fontFamily: "var(--ln-script)",
              fontSize: "clamp(34px, 9.5vw, 44px)",
              lineHeight: 0.9,
              color: COLORS.blushText,
            }}
          >
            You
          </span>
        </div>
      </div>

      {/* Song card with peeking spinning vinyl disc (when Creator attached a Song) */}
      {song && (
        <div
          style={{
            marginTop: 20,
            padding: "14px 16px",
            borderRadius: 10,
            background: "rgba(38, 6, 11, 0.45)",
            border: `1px solid ${COLORS.borderBurgundy}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <VinylSleeve coverUrl={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontFamily: "var(--ln-mono)",
                fontSize: 10.5,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: COLORS.blushText,
              }}
            >
              ♪ our song · playing
            </div>
            <p
              style={{
                margin: "4px 0 0",
                fontFamily: "var(--ln-serif)",
                fontStyle: "italic",
                fontSize: 18,
                lineHeight: 1.25,
                color: COLORS.creamText,
              }}
            >
              the song I picked for us
            </p>
            <a
              href={song.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 5,
                fontFamily: "var(--ln-sans)",
                fontSize: 12,
                color: COLORS.creamTextSoft,
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              listen on YouTube ↗
            </a>
          </div>
        </div>
      )}

      {/* Divider */}
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          margin: "22px 0 18px",
        }}
      >
        <span style={{ flex: 1, height: 1, background: COLORS.borderBurgundy }} />
        <SketchHeart size={18} color={COLORS.blushText} />
        <span style={{ flex: 1, height: 1, background: COLORS.borderBurgundy }} />
      </div>

      {/* Plan details: Multi-stop itinerary OR single-place date */}
      {hasMultipleStops ? (
        <div>
          <div
            style={{
              textAlign: "center",
              fontFamily: "var(--ln-mono)",
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: COLORS.blushText,
              marginBottom: 14,
            }}
          >
            {plan.title || "our little itinerary"}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {plan.stops.map((stop, idx) => (
              <div
                key={`${stop.title}-${idx}`}
                style={{
                  padding: "14px 16px",
                  borderRadius: 8,
                  background: "rgba(38, 6, 11, 0.34)",
                  border: `1px solid ${COLORS.borderBurgundy}`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontFamily: "var(--ln-serif)", fontSize: 21, fontWeight: 600, color: COLORS.creamText }}>
                    <span style={{ fontFamily: "var(--ln-mono)", fontSize: 12, color: COLORS.blushText, marginRight: 8 }}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {stop.title}
                  </span>
                  {stop.time && (
                    <span style={{ fontFamily: "var(--ln-mono)", fontSize: 11.5, color: COLORS.blushText }}>
                      {stop.time}
                    </span>
                  )}
                </div>
                {stop.description && (
                  <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-sans)", fontSize: 13.5, lineHeight: 1.5, color: COLORS.creamTextSoft }}>
                    {stop.description}
                  </p>
                )}
                {(stop.place || stop.mapUrl) && (
                  <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 12px" }}>
                    {stop.place && (
                      <span style={{ fontFamily: "var(--ln-sans)", fontSize: 13, color: COLORS.blushText }}>
                        📍 {stop.place}
                      </span>
                    )}
                    {stop.mapUrl && (
                      <a
                        href={stop.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontFamily: "var(--ln-mono)",
                          fontSize: 11.5,
                          color: COLORS.creamText,
                          textDecoration: "underline",
                          textUnderlineOffset: 3,
                        }}
                      >
                        open map ↗
                      </a>
                    )}
                  </div>
                )}
                {stop.photos.length > 0 && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: stop.photos.length === 1 ? "1fr" : "repeat(2, minmax(0, 1fr))",
                      gap: 12,
                      marginTop: 14,
                    }}
                  >
                    {stop.photos.slice(0, 2).map((photo, pIdx) => (
                      <ScallopedStampFrame key={pIdx} caption={photo.caption || undefined}>
                        <img
                          src={photo.url}
                          alt={photo.alt || stop.title}
                          style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }}
                        />
                      </ScallopedStampFrame>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : hasSingleDetails ? (
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: "var(--ln-mono)",
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: COLORS.blushText,
            }}
          >
            what i have in mind
          </div>

          {(plan.activity || plan.place) && (
            <h3
              style={{
                margin: "10px 0 0",
                fontFamily: "var(--ln-serif)",
                fontWeight: 600,
                fontSize: "clamp(26px, 7vw, 32px)",
                lineHeight: 1.15,
                color: COLORS.creamText,
              }}
            >
              {plan.activity || plan.place}
            </h3>
          )}

          {plan.activity && plan.place && (
            <p style={{ margin: "6px 0 0", fontFamily: "var(--ln-sans)", fontSize: 15, color: COLORS.blushText }}>
              📍 {plan.place}
            </p>
          )}

          {plan.mapUrl && (
            <a
              href={plan.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 10,
                padding: "6px 14px",
                borderRadius: 999,
                border: `1px solid ${COLORS.borderBurgundy}`,
                background: "rgba(250, 244, 236, 0.08)",
                fontFamily: "var(--ln-mono)",
                fontSize: 12,
                color: COLORS.creamText,
                textDecoration: "none",
              }}
            >
              open in maps ↗
            </a>
          )}

          {(plan.dressCode || plan.notes) && (
            <div
              style={{
                marginTop: 16,
                padding: "12px 14px",
                borderRadius: 8,
                background: "rgba(38, 6, 11, 0.34)",
                border: `1px solid ${COLORS.borderBurgundy}`,
                display: "flex",
                flexDirection: "column",
                gap: 6,
                fontFamily: "var(--ln-sans)",
                fontSize: 13.5,
                lineHeight: 1.45,
                color: COLORS.creamTextSoft,
              }}
            >
              {plan.dressCode && (
                <div>
                  <strong style={{ color: COLORS.blushText, fontWeight: 600 }}>Wear:</strong> {plan.dressCode}
                </div>
              )}
              {plan.notes && <div style={{ whiteSpace: "pre-line" }}>{plan.notes}</div>}
            </div>
          )}

          {plan.photos.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: plan.photos.length === 1 ? "minmax(0, 230px)" : "repeat(2, minmax(0, 1fr))",
                justifyContent: "center",
                gap: 14,
                marginTop: 20,
              }}
            >
              {plan.photos.slice(0, 4).map((photo, idx) => (
                <ScallopedStampFrame
                  key={idx}
                  caption={photo.caption || undefined}
                  style={{ transform: idx % 2 === 0 ? "rotate(-1.5deg)" : "rotate(1.5deg)" }}
                >
                  <img
                    src={photo.url}
                    alt={photo.alt || "plan photo"}
                    style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }}
                  />
                </ScallopedStampFrame>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "18px 8px" }}>
          <p
            style={{
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontSize: 22,
              lineHeight: 1.35,
              color: COLORS.creamText,
              margin: 0,
            }}
          >
            Just you, me, and nowhere else to be.
          </p>
          <p style={{ marginTop: 8, fontFamily: "var(--ln-sans)", fontSize: 13, color: COLORS.creamTextSoft }}>
            Flip to the next page to pick our date.
          </p>
        </div>
      )}
    </article>
  );
}
