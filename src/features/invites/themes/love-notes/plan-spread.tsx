"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { ScallopedStampFrame, SketchHeart, VinylSleeve, WavyHeartThread } from "./ornaments";
import { COLORS } from "./palette";

/**
 * Page 03 — Editorial Split Magazine Spread (Ref #3, #4, #5):
 * Top crimson band: "THIS REMINDS ME OF You" with large spinning vinyl record peeking out of its sleeve.
 * Bottom cream magazine sheet: asymmetric postage-stamp Plan collage linked by a wavy heart thread.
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
        borderRadius: "2px 6px 6px 2px",
        overflow: "hidden",
        backgroundColor: COLORS.cream,
        boxShadow: "0 18px 42px rgba(24, 3, 7, 0.48)",
      }}
    >
      {/* TOP BAND: Deep crimson "THIS REMINDS ME OF You" + Spinning Vinyl Sleeve */}
      <div
        style={{
          position: "relative",
          backgroundColor: "#75101c",
          backgroundImage: `${GRAIN}, linear-gradient(150deg, #861321 0%, #5b0c16 100%)`,
          color: COLORS.creamText,
          padding: "22px 22px 24px 26px",
        }}
      >
        {/* Subtle book spine crease */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 12,
            background: "linear-gradient(90deg, rgba(20,2,5,0.4) 0%, transparent 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "var(--ln-mono)",
            fontSize: 10,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "rgba(250, 244, 236, 0.7)",
            marginBottom: 10,
          }}
        >
          <span>SIDE A · 02.14</span>
          <span>OUR SOUNDTRACK</span>
        </div>

        <div style={{ textAlign: "center" }}>
          <span
            style={{
              fontFamily: "var(--ln-serif)",
              fontSize: "clamp(15px, 4.2vw, 18px)",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: COLORS.creamText,
            }}
          >
            THIS REMINDS ME OF{" "}
          </span>
          <span
            style={{
              fontFamily: "var(--ln-script)",
              fontSize: "clamp(34px, 9.5vw, 44px)",
              lineHeight: 0.85,
              color: "#f5d7b8",
            }}
          >
            You
          </span>
        </div>

        {song ? (
          <div
            style={{
              marginTop: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
            }}
          >
            <VinylSleeve coverUrl={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`} size={88} />
            <div style={{ minWidth: 0, textAlign: "left" }}>
              <div
                style={{
                  fontFamily: "var(--ln-mono)",
                  fontSize: 10,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: COLORS.blushText,
                }}
              >
                ♪ NOW SPINNING
              </div>
              <p
                style={{
                  margin: "4px 0 0",
                  fontFamily: "var(--ln-serif)",
                  fontStyle: "italic",
                  fontSize: 19,
                  lineHeight: 1.2,
                  color: COLORS.creamText,
                }}
              >
                the track I picked for us
              </p>
              <a
                href={song.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: 6,
                  fontFamily: "var(--ln-mono)",
                  fontSize: 11,
                  color: "#f5d7b8",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                open on YouTube ↗
              </a>
            </div>
          </div>
        ) : (
          <p
            style={{
              margin: "12px 0 0",
              textAlign: "center",
              fontFamily: "var(--ln-serif)",
              fontStyle: "italic",
              fontSize: 16,
              color: COLORS.blushText,
            }}
          >
            every good night starts with a little plan.
          </p>
        )}
      </div>

      {/* BOTTOM BAND: Warm cream editorial Plan collage */}
      <div
        style={{
          position: "relative",
          backgroundColor: COLORS.cream,
          backgroundImage: GRAIN,
          color: COLORS.ink,
          padding: "20px 22px 26px 26px",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 12,
            background: "linear-gradient(90deg, rgba(60,20,24,0.14) 0%, transparent 100%)",
          }}
        />

        {hasMultipleStops ? (
          <div>
            <div
              style={{
                textAlign: "center",
                fontFamily: "var(--ln-mono)",
                fontSize: 10.5,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: COLORS.burgundyBright,
                marginBottom: 12,
              }}
            >
              {plan.title || "our little itinerary"}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {plan.stops.map((stop, idx) => (
                <div key={`${stop.title}-${idx}`}>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                    <h3 style={{ margin: 0, fontFamily: "var(--ln-serif)", fontSize: 21, fontWeight: 600, color: COLORS.burgundyDeep }}>
                      <span style={{ fontFamily: "var(--ln-script)", fontSize: 26, color: COLORS.burgundyBright, marginRight: 8 }}>
                        {idx + 1}.
                      </span>
                      {stop.title}
                    </h3>
                    {stop.time && (
                      <span style={{ fontFamily: "var(--ln-mono)", fontSize: 11, color: COLORS.inkSoft }}>{stop.time}</span>
                    )}
                  </div>
                  {stop.description && (
                    <p style={{ margin: "4px 0 0", fontFamily: "var(--ln-sans)", fontSize: 13.5, lineHeight: 1.5, color: COLORS.inkSoft }}>
                      {stop.description}
                    </p>
                  )}
                  {(stop.place || stop.mapUrl) && (
                    <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 12.5 }}>
                      {stop.place && <span style={{ color: COLORS.burgundy }}>{stop.place}</span>}
                      {stop.mapUrl && (
                        <a
                          href={stop.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontFamily: "var(--ln-mono)", color: COLORS.burgundyBright, textDecoration: "underline" }}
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
                        marginTop: 10,
                      }}
                    >
                      {stop.photos.slice(0, 2).map((photo, pIdx) => (
                        <ScallopedStampFrame
                          key={pIdx}
                          caption={photo.caption || undefined}
                          style={{ transform: pIdx % 2 === 0 ? "rotate(-1.6deg)" : "rotate(1.6deg)" }}
                        >
                          <img
                            src={photo.url}
                            alt={photo.alt || stop.title}
                            style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }}
                          />
                        </ScallopedStampFrame>
                      ))}
                    </div>
                  )}
                  {idx < plan.stops.length - 1 && <WavyHeartThread style={{ marginTop: 10 }} />}
                </div>
              ))}
            </div>
          </div>
        ) : hasSingleDetails ? (
          <div>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "var(--ln-mono)",
                  fontSize: 10.5,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: COLORS.inkSoft,
                }}
              >
                feature story · the plan
              </div>

              {(plan.activity || plan.place) && (
                <h3
                  style={{
                    margin: "6px 0 0",
                    fontFamily: "var(--ln-serif)",
                    fontWeight: 700,
                    fontSize: "clamp(26px, 7.2vw, 33px)",
                    lineHeight: 1.1,
                    color: COLORS.burgundyDeep,
                  }}
                >
                  {plan.activity || plan.place}
                </h3>
              )}

              {plan.activity && plan.place && (
                <p style={{ margin: "5px 0 0", fontFamily: "var(--ln-serif)", fontStyle: "italic", fontSize: 17, color: COLORS.burgundyBright }}>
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
                    fontFamily: "var(--ln-mono)",
                    fontSize: 11.5,
                    color: COLORS.burgundy,
                    borderBottom: "1px solid rgba(125, 20, 33, 0.45)",
                    paddingBottom: 2,
                    textDecoration: "none",
                  }}
                >
                  view on map ↗
                </a>
              )}
            </div>

            <WavyHeartThread style={{ margin: "12px 0 14px" }} />

            {/* Asymmetric editorial postage-stamp collage */}
            {plan.photos.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: plan.photos.length === 1 ? "minmax(0, 240px)" : "repeat(2, minmax(0, 1fr))",
                  justifyContent: "center",
                  gap: 14,
                  alignItems: "start",
                }}
              >
                {plan.photos.slice(0, 3).map((photo, idx) => (
                  <ScallopedStampFrame
                    key={idx}
                    caption={photo.caption || undefined}
                    style={{
                      transform: idx === 0 ? "rotate(-2.2deg)" : idx === 1 ? "rotate(2.4deg) translateY(10px)" : "rotate(-1deg)",
                      gridColumn: plan.photos.length === 3 && idx === 2 ? "1 / -1" : undefined,
                      maxWidth: plan.photos.length === 3 && idx === 2 ? 220 : undefined,
                      marginInline: plan.photos.length === 3 && idx === 2 ? "auto" : undefined,
                    }}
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

            {(plan.dressCode || plan.notes) && (
              <div
                style={{
                  marginTop: 18,
                  paddingTop: 12,
                  borderTop: "1px dashed rgba(107, 71, 75, 0.25)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  fontFamily: "var(--ln-sans)",
                  fontSize: 13.5,
                  lineHeight: 1.5,
                  color: COLORS.inkSoft,
                  textAlign: "center",
                }}
              >
                {plan.dressCode && (
                  <div>
                    <span style={{ fontFamily: "var(--ln-mono)", fontSize: 11, textTransform: "uppercase", color: COLORS.burgundyBright }}>
                      wear ·{" "}
                    </span>
                    {plan.dressCode}
                  </div>
                )}
                {plan.notes && <div style={{ whiteSpace: "pre-line" }}>{plan.notes}</div>}
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "24px 8px" }}>
            <SketchHeart size={24} style={{ margin: "0 auto 10px" }} />
            <p style={{ fontFamily: "var(--ln-serif)", fontStyle: "italic", fontSize: 22, color: COLORS.burgundyDeep, margin: 0 }}>
              Just you, me, and nowhere else to be.
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
