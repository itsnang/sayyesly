"use client";

import { useState } from "react";
import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { CurvedArrow, MaskingTape, MetalBinderClip, Rosebud, SketchHeart } from "./ornaments";
import { COLORS } from "./palette";

type BoothFrame =
  | { kind: "photo"; url: string; alt: string }
  | { kind: "emblem"; label: string; symbol: "heart" | "rose" };

function collectBoothFrames(invite: PublicInvite): BoothFrame[] {
  const seen = new Set<string>();
  const photos: BoothFrame[] = [];
  const push = (url: string | null | undefined, alt: string) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    photos.push({ kind: "photo", url, alt });
  };
  push(invite.imageUrl, "our photo");
  for (const photo of invite.plan.photos) push(photo.url, photo.alt || photo.caption || "plan photo");
  for (const stop of invite.plan.stops) {
    for (const photo of stop.photos) push(photo.url, photo.alt || photo.caption || stop.title);
  }
  const trimmed = photos.slice(0, 4);
  const fallbacks: BoothFrame[] = [
    { kind: "emblem", label: "02.14", symbol: "heart" },
    { kind: "emblem", label: "for you", symbol: "rose" },
    { kind: "emblem", label: "love", symbol: "heart" },
    { kind: "emblem", label: "vol. i", symbol: "rose" },
  ];
  while (trimmed.length < 4) {
    const next = fallbacks[trimmed.length];
    if (next) trimmed.push(next);
    else break;
  }
  return trimmed;
}

/**
 * Artifact 1 — Faithful recreation of Ref #2 ([LOVE NOTES] binder sheet):
 * Tan kraft board peeking behind, torn top masking tape, silver binder clip on left,
 * 4 binder holes + metallic rings on right, VOL. I / 02.14, bold red [LOVE NOTES],
 * clean centered paragraph, tilted 4-frame B&W photo strip taped across the right photo,
 * 3 sketchy crayon hearts, "a small memory" + curved arrow, and bottom corner captions.
 */
export function NotesSpread({ invite }: { invite: PublicInvite }) {
  const frames = collectBoothFrames(invite);
  const [developed, setDeveloped] = useState(false);
  const [flashCount, setFlashCount] = useState(0);

  const noteText =
    invite.message?.trim() ||
    "We were wandering through the city when we stumbled upon a photo booth. On a whim, we stepped inside, took a few photos, and continued our day.";

  const handleToggleDevelop = () => {
    setFlashCount((n) => n + 1);
    setDeveloped((prev) => !prev);
  };

  return (
    <div style={{ position: "relative", padding: "10px 6px 4px" }}>
      {/* Tan kraft backing card peeking behind the loose-leaf sheet (Ref #2) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "4px 2px -6px -4px",
          borderRadius: 2,
          background: `linear-gradient(155deg, ${COLORS.kraftLight} 0%, ${COLORS.kraft} 100%)`,
          backgroundImage: GRAIN,
          transform: "rotate(-1deg)",
          boxShadow: "0 20px 44px rgba(14, 2, 4, 0.55)",
        }}
      />

      {/* Torn masking tape sticking the top of the sheet onto the kraft board */}
      <MaskingTape
        width={142}
        height={24}
        style={{ position: "absolute", top: -4, left: "54%", transform: "translateX(-50%) rotate(-1deg)", zIndex: 5 }}
      />

      <article
        style={{
          position: "relative",
          zIndex: 2,
          backgroundColor: COLORS.sheetWhite,
          backgroundImage: GRAIN,
          color: COLORS.ink,
          borderRadius: 2,
          padding: "24px 32px 22px 26px",
          boxShadow: "0 8px 22px rgba(20, 4, 6, 0.28)",
        }}
      >
        {/* Silver binder clip clamping left edge (Ref #2) */}
        <MetalBinderClip style={{ position: "absolute", left: -17, top: "45%", zIndex: 6, filter: "drop-shadow(2px 4px 6px rgba(15,2,4,0.38))" }} />

        {/* 4 punched holes + metallic binder rings peeking on right edge (Ref #2) */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 10,
            top: 66,
            bottom: 66,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            pointerEvents: "none",
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <span key={i} style={{ position: "relative", display: "block", width: 11, height: 11 }}>
              <span
                style={{
                  display: "block",
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: "#dad3ca",
                  boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.35)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 7,
                  top: 3,
                  width: 16,
                  height: 5,
                  borderRadius: 99,
                  background: "linear-gradient(180deg, #f3f1ee, #9c9895)",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.35)",
                }}
              />
            </span>
          ))}
        </div>

        {/* VOL. I / 02.14 clean Space Grotesk header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "var(--ln-print)",
            fontSize: 11.5,
            fontWeight: 600,
            letterSpacing: "0.14em",
            fontVariantNumeric: "tabular-nums",
            color: "#433638",
            paddingRight: 10,
          }}
        >
          <span>VOL. I</span>
          <span>02.14</span>
        </div>

        {/* Bracketed [LOVE NOTES] marker title (echoes lornsamnang.com wf-region in Architects Daughter) */}
        <h1
          style={{
            margin: "22px 0 0",
            textAlign: "center",
            fontFamily: "var(--ln-marker)",
            fontWeight: 400,
            fontSize: "clamp(26px, 7.6vw, 33px)",
            letterSpacing: "0.09em",
            color: "#7c1118",
            lineHeight: 1.08,
          }}
        >
          [LOVE NOTES]
        </h1>

        {/* Clean compact centered paragraph in Space Grotesk (exact Ref #2 proportions) */}
        <p
          style={{
            margin: "12px auto 0",
            maxWidth: 288,
            textAlign: "center",
            fontFamily: "var(--ln-print)",
            fontSize: 13,
            lineHeight: 1.56,
            letterSpacing: "-0.005em",
            color: "#3e3133",
            whiteSpace: "pre-line",
          }}
        >
          {noteText}
        </p>

        {/* Tilted 4-cut interactive photo-booth strip (tap to flash & develop from vintage B&W to warm Kodachrome) */}
        <div style={{ position: "relative", margin: "28px 0 22px", padding: "8px 0" }}>
          <SketchHeart size={28} rotate={-18} style={{ position: "absolute", left: 10, top: -18, zIndex: 3 }} />
          <SketchHeart size={30} rotate={18} style={{ position: "absolute", right: 20, top: -24, zIndex: 3 }} />

          <div
            style={{
              textAlign: "center",
              marginBottom: 8,
              fontFamily: "var(--ln-marker)",
              fontSize: 11.5,
              letterSpacing: "0.04em",
              color: developed ? "#7c1118" : "#6c5a5c",
              transition: "color 0.45s ease",
              transform: "rotate(-2deg)",
            }}
          >
            {developed ? "kodachrome · tap for b&w ✦" : "tap strip to develop ✦"}
          </div>

          <button
            type="button"
            onClick={handleToggleDevelop}
            aria-pressed={developed}
            aria-label={developed ? "Photo strip developed in color. Tap to switch back to vintage black and white." : "Tap photo strip to develop from black and white into warm color."}
            className="ln-strip-btn ln-focus-light"
            style={{
              position: "relative",
              width: "100%",
              background: "#ffffff",
              padding: "6px 12px 6px 6px",
              boxShadow: developed
                ? "0 11px 24px rgba(72, 18, 22, 0.28)"
                : "0 8px 20px rgba(45, 16, 20, 0.22)",
              border: "1px solid rgba(43, 23, 25, 0.1)",
              transform: "rotate(-6.5deg)",
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: 3.5,
              cursor: "pointer",
              textAlign: "left",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {frames.map((frame, i) => (
              <div
                key={i}
                style={{
                  position: "relative",
                  aspectRatio: "3 / 4",
                  background: "#261b1c",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {frame.kind === "photo" ? (
                  <>
                    <img
                      src={frame.url}
                      alt={frame.alt}
                      className="ln-photo-img"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        filter: developed
                          ? "grayscale(0%) saturate(1.22) contrast(1.06) sepia(0.14) brightness(1.02)"
                          : "grayscale(100%) contrast(1.1) brightness(0.96)",
                        transition: "filter 0.78s cubic-bezier(0.22, 1, 0.36, 1)",
                        display: "block",
                      }}
                    />
                    {/* Warm Kodachrome amber film-bloom layer */}
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "radial-gradient(circle at 30% 25%, rgba(255, 220, 168, 0.22), rgba(163, 13, 23, 0.08) 85%)",
                        mixBlendMode: "soft-light",
                        opacity: developed ? 1 : 0,
                        transition: "opacity 0.75s ease",
                        pointerEvents: "none",
                      }}
                    />
                  </>
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: developed
                        ? i % 2 === 0
                          ? "#68131b"
                          : "#f5ead6"
                        : i % 2 === 0
                          ? "#2e2829"
                          : "#eae4dc",
                      color: developed
                        ? i % 2 === 0
                          ? "#f6deb4"
                          : "#8d111a"
                        : i % 2 === 0
                          ? "#f4f1ec"
                          : "#544749",
                      transition: "background-color 0.72s ease, color 0.72s ease",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                    }}
                  >
                    {frame.symbol === "rose" ? (
                      <Rosebud width={28} color="currentColor" />
                    ) : (
                      <SketchHeart size={18} color="currentColor" />
                    )}
                    <span
                      style={{
                        fontFamily: "var(--ln-print)",
                        fontSize: 8.5,
                        fontWeight: 600,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                      }}
                    >
                      {frame.label}
                    </span>
                  </div>
                )}
              </div>
            ))}

            {/* Crisp camera shutter flash overlay (380ms fade) */}
            {flashCount > 0 && (
              <span
                key={flashCount}
                aria-hidden="true"
                className="ln-shutter-flash"
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0,
                  background: "radial-gradient(circle at 50% 45%, #fffef9 0%, #fff6e6 65%, rgba(255, 246, 230, 0.92) 100%)",
                  pointerEvents: "none",
                  zIndex: 3,
                }}
              />
            )}

            {/* Bold diagonal masking tape covering bottom-right corner of the photo strip (Ref #2) */}
            <MaskingTape
              width={116}
              height={32}
              style={{ position: "absolute", right: -16, bottom: -6, transform: "rotate(-42deg)", zIndex: 4 }}
            />
          </button>
        </div>

        {/* Ref #2 annotation row: "a small memory" (wf-note marker) + curved arrow left, Caveat reflection + heart right */}
        <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 14, alignItems: "center", marginTop: 18, paddingRight: 10 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            <span
              style={{
                fontFamily: "var(--ln-marker)",
                fontSize: 15,
                lineHeight: 1.15,
                letterSpacing: "0.02em",
                color: "#7c1118",
                paddingLeft: 18,
                transform: "rotate(-3deg)",
              }}
            >
              a small
              <br />
              memory
            </span>
            <CurvedArrow width={74} style={{ marginTop: 2 }} />
          </div>

          <div style={{ textAlign: "right" }}>
            <p
              style={{
                fontFamily: "var(--ln-hand)",
                fontWeight: 600,
                fontSize: 19,
                lineHeight: 1.18,
                color: "#4e3f41",
                margin: 0,
                transform: "rotate(1.5deg)",
              }}
            >
              {invite.question.map((s) => s.text).join("")}
            </p>
            <SketchHeart size={26} rotate={-10} style={{ margin: "12px 0 0 auto" }} />
          </div>
        </div>

        {/* Bottom corner captions matching Ref #2 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            marginTop: 22,
            fontFamily: "var(--ln-print)",
            fontSize: 10.5,
            fontWeight: 500,
            letterSpacing: "0.04em",
            color: "#5b4c4e",
            paddingRight: 10,
          }}
        >
          <span>moments become memories</span>
          <span>memories become stories</span>
        </div>
      </article>
    </div>
  );
}
