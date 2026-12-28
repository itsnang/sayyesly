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
 * Artifact 2 — Faithful recreation of Ref #3 (middle-right + bottom-left) & Ref #5 (vinyl):
 * Deep oxblood "THIS REMINDS ME OF You" panel with interactive mini vinyl turntable +
 * scalloped cream postage-stamp photo frames (tap any stamp to inspect in a tactile paper lightbox)
 * & peeking dark-chocolate cat silhouette.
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
      <article
        style={{
          position: "relative",
          backgroundColor: COLORS.oxblood,
          backgroundImage: `${GRAIN}, linear-gradient(160deg, #691821 0%, ${COLORS.oxblood} 55%, ${COLORS.oxbloodDark} 100%)`,
          color: COLORS.cream,
          borderRadius: 3,
          padding: "26px 20px 30px",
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

        {/* Song card with tactile mini record player (slide-out vinyl + pivoting tonearm) */}
        {song && (
          <div
            style={{
              marginTop: 20,
              padding: "14px 14px",
              background: "rgba(38, 6, 10, 0.44)",
              border: "1px solid rgba(250, 244, 236, 0.16)",
              borderRadius: 4,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <VinylSleeve
              coverUrl={`https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`}
              size={72}
              playing={vinylPlaying}
              onToggle={() => setVinylPlaying((prev) => !prev)}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontFamily: "var(--ln-marker)",
                  fontSize: 11,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: COLORS.goldCream,
                }}
              >
                {vinylPlaying ? "♪ spinning for you" : "♪ tap vinyl to spin"}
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
                className="ln-focus-dark"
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
              <>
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
                        onOpen={() => openStamp({ url: photo.url, alt: photo.alt || "plan photo", caption: photo.caption || undefined })}
                        openLabel={photo.caption ? `Inspect stamp photo: ${photo.caption}` : `Inspect stamp photo ${idx + 1}`}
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
                <p
                  style={{
                    margin: "14px 0 0",
                    fontFamily: "var(--ln-marker)",
                    fontSize: 11.5,
                    letterSpacing: "0.05em",
                    color: "rgba(246, 222, 180, 0.72)",
                  }}
                >
                  tap any stamp to hold closer ✦
                </p>
              </>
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

      {/* Tactile paper stamp lightbox (portaled to document.body so fixed positioning always centers in viewport) */}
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
              backgroundColor: "rgba(24, 4, 7, 0.8)",
              backdropFilter: "blur(5px)",
              WebkitBackdropFilter: "blur(5px)",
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
              width: "min(360px, 100%)",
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
                  letterSpacing: "0.14em",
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
                  fontFamily: "var(--ln-marker)",
                  fontSize: 14,
                  letterSpacing: "0.04em",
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
                  fontSize: 26,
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
