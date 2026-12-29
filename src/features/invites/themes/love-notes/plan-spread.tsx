"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { ScallopedStampFrame, VinylSleeve } from "./ornaments";
import { COLORS } from "./palette";

type ActiveStamp = {
  url: string;
  alt: string;
  caption?: string | undefined;
};

/**
 * Band 3 — Full-bleed deep oxblood editorial spread:
 * "THIS REMINDS ME OF You" hairline masthead, minimalist vinyl turntable shelf,
 * airy Plan typography, and asymmetrical scalloped postage-stamp collage + hand-drawn peeking cat.
 */
export function PlanSpread({ invite }: { invite: PublicInvite }) {
  const { plan, song } = invite;
  const [vinylPlaying, setVinylPlaying] = useState(false);
  const [activeStamp, setActiveStamp] = useState<ActiveStamp | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const hasMultipleStops = plan.stops.length > 1;
  const hasSingleDetails = Boolean(
    plan.activity || plan.place || plan.dressCode || plan.notes || plan.mapUrl || plan.photos.length > 0,
  );

  const openStamp = (stamp: ActiveStamp) => {
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      lastTriggerRef.current = document.activeElement;
    }
    setActiveStamp(stamp);
  };

  const closeStamp = () => {
    setActiveStamp(null);
    const trigger = lastTriggerRef.current;
    if (trigger && typeof trigger.focus === "function") {
      requestAnimationFrame(() => trigger.focus());
    }
  };

  useEffect(() => {
    if (!activeStamp) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setActiveStamp(null);
        const trigger = lastTriggerRef.current;
        if (trigger && typeof trigger.focus === "function") {
          requestAnimationFrame(() => trigger.focus());
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeStamp]);

  return (
    <>
      <section
        aria-label="Our plan and song"
        style={{
          width: "100%",
          backgroundColor: COLORS.oxblood,
          backgroundImage: `${GRAIN}, linear-gradient(180deg, #5d151e 0%, ${COLORS.oxblood} 45%, ${COLORS.oxbloodDark} 100%)`,
          color: COLORS.cream,
          padding: "56px 20px 66px",
          display: "flex",
          justifyContent: "center",
          borderTop: "1px solid rgba(246, 222, 180, 0.14)",
        }}
      >
        <div style={{ width: "min(436px, 100%)" }}>
          {/* Editorial masthead flanked by delicate hairline rules */}
          <div style={{ textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <span aria-hidden="true" style={{ flex: 1, height: 1, background: "rgba(246, 222, 180, 0.22)" }} />
              <span
                style={{
                  fontFamily: "var(--ln-print)",
                  fontWeight: 600,
                  fontSize: 11.5,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "rgba(248, 244, 236, 0.88)",
                  whiteSpace: "nowrap",
                }}
              >
                THIS REMINDS ME OF
              </span>
              <span aria-hidden="true" style={{ flex: 1, height: 1, background: "rgba(246, 222, 180, 0.22)" }} />
            </div>
            <div
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 700,
                fontSize: 56,
                lineHeight: 0.88,
                color: COLORS.goldCream,
                marginTop: 4,
              }}
            >
              You
            </div>
          </div>

          {/* Minimalist hairline vinyl turntable shelf */}
          {song && (
            <div
              style={{
                marginTop: 26,
                padding: "18px 4px",
                borderTop: "1px solid rgba(246, 222, 180, 0.18)",
                borderBottom: "1px solid rgba(246, 222, 180, 0.18)",
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <VinylSleeve
                coverUrl={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`}
                size={76}
                playing={vinylPlaying}
                onToggle={() => setVinylPlaying((prev) => !prev)}
              />
              <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  {vinylPlaying && (
                    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: 2, height: 11 }}>
                      <span className="ln-eq-a" style={{ width: 2, height: "100%", background: COLORS.goldCream, borderRadius: 1 }} />
                      <span className="ln-eq-b" style={{ width: 2, height: "100%", background: COLORS.goldCream, borderRadius: 1 }} />
                      <span className="ln-eq-c" style={{ width: 2, height: "100%", background: COLORS.goldCream, borderRadius: 1 }} />
                    </span>
                  )}
                  <span
                    style={{
                      fontFamily: "var(--ln-print)",
                      fontSize: 10.5,
                      fontWeight: 600,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: COLORS.goldCream,
                    }}
                  >
                    {vinylPlaying ? "side a · spinning" : "side a · our song"}
                  </span>
                </div>
                <a
                  href={song.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ln-focus-dark"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 13px",
                    borderRadius: 999,
                    border: "1px solid rgba(246, 222, 180, 0.32)",
                    background: "rgba(38, 6, 10, 0.34)",
                    fontFamily: "var(--ln-print)",
                    fontSize: 12,
                    fontWeight: 500,
                    letterSpacing: "0.03em",
                    color: COLORS.cream,
                    textDecoration: "none",
                  }}
                >
                  <span>listen on YouTube</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          )}

          {/* Plan details + asymmetrical scalloped postage-stamp collage */}
          {hasMultipleStops ? (
            <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 20 }}>
              {plan.title && (
                <div
                  style={{
                    textAlign: "center",
                    fontFamily: "var(--ln-print)",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.18em",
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
                    padding: "18px 0 20px",
                    borderTop: "1px solid rgba(246, 222, 180, 0.18)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: "var(--ln-hand)",
                        fontSize: 28,
                        fontWeight: 700,
                        lineHeight: 1.08,
                        color: COLORS.cream,
                        display: "flex",
                        alignItems: "baseline",
                        gap: 9,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--ln-print)",
                          fontWeight: 600,
                          fontSize: 11,
                          letterSpacing: "0.12em",
                          color: COLORS.goldCream,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{stop.title}</span>
                    </h3>
                    {stop.time && (
                      <span
                        style={{
                          fontFamily: "var(--ln-print)",
                          fontSize: 11.5,
                          fontWeight: 500,
                          letterSpacing: "0.06em",
                          fontVariantNumeric: "tabular-nums",
                          color: COLORS.goldCream,
                        }}
                      >
                        {stop.time}
                      </span>
                    )}
                  </div>
                  {stop.description && (
                    <p style={{ margin: "8px 0 0", fontFamily: "var(--ln-print)", fontSize: 13.5, lineHeight: 1.6, color: "rgba(250, 244, 236, 0.84)" }}>
                      {stop.description}
                    </p>
                  )}
                  {(stop.place || stop.mapUrl) && (
                    <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 12px", fontSize: 12.5, fontFamily: "var(--ln-print)" }}>
                      {stop.place && <span style={{ color: COLORS.goldCream }}>{stop.place}</span>}
                      {stop.mapUrl && (
                        <a href={stop.mapUrl} target="_blank" rel="noopener noreferrer" className="ln-focus-dark" style={{ color: COLORS.cream, textDecoration: "underline", textUnderlineOffset: 3 }}>
                          open map ↗
                        </a>
                      )}
                    </div>
                  )}
                  {stop.photos.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: stop.photos.length === 1 ? "minmax(0, 260px)" : "repeat(2, minmax(0, 1fr))", justifyContent: "center", gap: 14, marginTop: 16 }}>
                      {stop.photos.slice(0, 2).map((photo, pIdx) => (
                        <ScallopedStampFrame
                          key={pIdx}
                          caption={photo.caption || undefined}
                          withCat={idx === plan.stops.length - 1 && pIdx === stop.photos.length - 1}
                          onOpen={() => openStamp({ url: photo.url, alt: photo.alt || stop.title, caption: photo.caption || undefined })}
                          openLabel={`Inspect stamp photo for ${stop.title}`}
                        >
                          <img src={photo.url} alt={photo.alt || stop.title} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", display: "block" }} />
                        </ScallopedStampFrame>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : hasSingleDetails ? (
            <div style={{ marginTop: 32, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "var(--ln-print)",
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: COLORS.goldCream,
                }}
              >
                the plan
              </div>

              {(plan.activity || plan.place) && (
                <h2
                  style={{
                    margin: "8px 0 0",
                    fontFamily: "var(--ln-hand)",
                    fontWeight: 700,
                    fontSize: "clamp(34px, 9vw, 44px)",
                    lineHeight: 1.02,
                    letterSpacing: "-0.01em",
                    color: COLORS.cream,
                    textWrap: "balance",
                  }}
                >
                  {plan.activity || plan.place}
                </h2>
              )}

              {plan.activity && plan.place && (
                <p
                  style={{
                    margin: "8px 0 0",
                    fontFamily: "var(--ln-print)",
                    fontSize: 13.5,
                    fontWeight: 500,
                    letterSpacing: "0.02em",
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
                  className="ln-focus-dark"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    marginTop: 12,
                    padding: "6px 14px",
                    borderRadius: 999,
                    border: "1px solid rgba(246, 222, 180, 0.3)",
                    fontFamily: "var(--ln-print)",
                    fontSize: 11.5,
                    fontWeight: 500,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: COLORS.cream,
                    textDecoration: "none",
                  }}
                >
                  <span>open in maps</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              {plan.photos.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: plan.photos.length === 1 ? "minmax(0, 260px)" : "repeat(2, minmax(0, 1fr))",
                    justifyContent: "center",
                    gap: 18,
                    marginTop: 28,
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
                        onOpen={() => openStamp({ url: photo.url, alt: photo.alt || "plan photo", caption: photo.caption || undefined })}
                        openLabel={photo.caption ? `Inspect stamp photo: ${photo.caption}` : `Inspect stamp photo ${idx + 1}`}
                        style={{
                          transform: idx === 0 ? "rotate(-2.2deg)" : idx === 1 ? "rotate(2.2deg) translateY(8px)" : "rotate(-0.8deg)",
                          gridColumn: plan.photos.length === 3 && idx === 2 ? "1 / -1" : undefined,
                          maxWidth: plan.photos.length === 3 && idx === 2 ? 256 : undefined,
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
                <div
                  style={{
                    marginTop: 28,
                    paddingTop: 18,
                    borderTop: "1px solid rgba(246, 222, 180, 0.16)",
                    fontFamily: "var(--ln-print)",
                    fontSize: 13,
                    lineHeight: 1.6,
                    color: "rgba(250, 244, 236, 0.84)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 5,
                  }}
                >
                  {plan.dressCode && (
                    <div>
                      <span style={{ color: COLORS.goldCream, fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", marginRight: 8 }}>
                        wear
                      </span>
                      <span>{plan.dressCode}</span>
                    </div>
                  )}
                  {plan.notes && <div style={{ whiteSpace: "pre-line" }}>{plan.notes}</div>}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {/* Tactile paper stamp lightbox (portaled to document.body) */}
      {activeStamp &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeStamp.caption ? `Stamp photo: ${activeStamp.caption}` : "Enlarged stamp photo"}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeStamp();
            }}
            className="ln-backdrop-in"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 80,
              backgroundColor: "rgba(24, 4, 7, 0.82)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px 18px",
            }}
          >
            <div
              className="ln-stamp-pop"
              style={{
                position: "relative",
                width: "min(372px, 100%)",
                backgroundColor: "#fbf7ef",
                backgroundImage: GRAIN,
                padding: "16px 16px 20px",
                borderRadius: 2,
                border: "2.5px dotted rgba(120, 20, 28, 0.36)",
                boxShadow: "0 24px 56px rgba(10, 1, 3, 0.62)",
                color: COLORS.ink,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--ln-print)",
                    fontSize: 10.5,
                    fontWeight: 600,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: COLORS.inkSoft,
                  }}
                >
                  02.14 · LOVE MAIL
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeStamp}
                  aria-label="Close stamp photo"
                  className="ln-focus-light"
                  style={{
                    background: "none",
                    border: "none",
                    padding: "2px 6px",
                    cursor: "pointer",
                    fontFamily: "var(--ln-print)",
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: COLORS.oxblood,
                  }}
                >
                  × close
                </button>
              </div>

              <div style={{ overflow: "hidden", borderRadius: 1, background: "#ece3d6" }}>
                <img
                  src={activeStamp.url}
                  alt={activeStamp.alt}
                  style={{
                    width: "100%",
                    maxHeight: "62svh",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>

              {activeStamp.caption && (
                <p
                  style={{
                    margin: "12px 0 0",
                    textAlign: "center",
                    fontFamily: "var(--ln-hand)",
                    fontWeight: 600,
                    fontSize: 27,
                    lineHeight: 1.12,
                    color: COLORS.oxblood,
                  }}
                >
                  {activeStamp.caption}
                </p>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
