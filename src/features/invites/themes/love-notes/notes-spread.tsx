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
 * Band 2 — Full-bleed deep oxblood desk holding the kraft-backed [LOVE NOTES]
 * binder sheet, silver clip, punched holes, and taped 4-cut interactive photo-booth strip.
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
    <section
      aria-label="Love note"
      style={{
        width: "100%",
        backgroundColor: COLORS.deskOxblood,
        backgroundImage: `${GRAIN}, radial-gradient(circle at 50% 18%, #4d0f18 0%, ${COLORS.deskOxblood} 72%)`,
        padding: "52px 20px 60px",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div style={{ position: "relative", width: "min(428px, 100%)", padding: "8px 6px 4px" }}>
        {/* Tan kraft backing board peeking cleanly behind the loose-leaf sheet */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "2px 0 -8px -6px",
            borderRadius: 3,
            background: `linear-gradient(155deg, ${COLORS.kraftLight} 0%, ${COLORS.kraft} 100%)`,
            backgroundImage: GRAIN,
            transform: "rotate(-1.2deg)",
            boxShadow: "0 24px 48px rgba(14, 2, 4, 0.56)",
          }}
        />

        {/* Torn masking tape sticking the top of the sheet onto the kraft board */}
        <MaskingTape
          width={140}
          height={24}
          style={{ position: "absolute", top: -6, left: "54%", transform: "translateX(-50%) rotate(-1.2deg)", zIndex: 5 }}
        />

        <article
          style={{
            position: "relative",
            zIndex: 2,
            backgroundColor: COLORS.sheetWhite,
            backgroundImage: GRAIN,
            color: COLORS.ink,
            borderRadius: 2,
            border: "1px solid rgba(94, 21, 29, 0.08)",
            padding: "26px 34px 24px 26px",
            boxShadow: "0 10px 26px rgba(20, 4, 6, 0.28)",
          }}
        >
          {/* Silver binder clip clamping left edge */}
          <MetalBinderClip style={{ position: "absolute", left: -17, top: "46%", zIndex: 6, filter: "drop-shadow(2px 4px 6px rgba(15,2,4,0.38))" }} />

          {/* 4 punched holes + metallic binder rings peeking on right edge */}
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
                    boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.32)",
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
                    boxShadow: "0 1px 2px rgba(0,0,0,0.32)",
                  }}
                />
              </span>
            ))}
          </div>

          {/* Crisp hairline masthead: VOL. I — 02.14 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingBottom: 12,
              paddingRight: 10,
              borderBottom: "1px solid rgba(94, 21, 29, 0.12)",
              fontFamily: "var(--ln-print)",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.16em",
              fontVariantNumeric: "tabular-nums",
              color: COLORS.inkSoft,
            }}
          >
            <span>VOL. I</span>
            <span>02.14</span>
          </div>

          {/* Bracketed [LOVE NOTES] marker title */}
          <h2
            style={{
              margin: "22px 0 0",
              textAlign: "center",
              fontFamily: "var(--ln-marker)",
              fontWeight: 400,
              fontSize: "clamp(25px, 7.2vw, 31px)",
              letterSpacing: "0.09em",
              color: "#7c1118",
              lineHeight: 1.08,
            }}
          >
            [LOVE NOTES]
          </h2>

          {/* Breathable centered note */}
          <p
            style={{
              margin: "14px auto 0",
              maxWidth: 296,
              textAlign: "center",
              fontFamily: "var(--ln-print)",
              fontSize: 13.5,
              lineHeight: 1.66,
              letterSpacing: "-0.005em",
              color: "#3b2c2e",
              whiteSpace: "pre-line",
              overflowWrap: "anywhere",
            }}
          >
            {noteText}
          </p>

          {/* Tilted 4-cut interactive photo-booth strip (tap to flash & develop B&W -> Kodachrome) */}
          <div style={{ position: "relative", margin: "32px 0 24px", padding: "8px 0" }}>
            <SketchHeart size={26} rotate={-18} style={{ position: "absolute", left: 8, top: -18, zIndex: 3 }} />
            <SketchHeart size={28} rotate={18} style={{ position: "absolute", right: 20, top: -22, zIndex: 3 }} />

            <button
              type="button"
              onClick={handleToggleDevelop}
              aria-pressed={developed}
              aria-label={
                developed
                  ? "Photo strip developed in color. Tap to switch back to vintage black and white."
                  : "Tap photo strip to develop from black and white into warm color."
              }
              className="ln-strip-btn ln-focus-light"
              style={{
                position: "relative",
                width: "100%",
                background: "#fdfbf7",
                padding: "7px 10px 14px 7px",
                boxShadow: developed
                  ? "0 14px 28px rgba(72, 18, 22, 0.28)"
                  : "0 10px 22px rgba(45, 16, 20, 0.22)",
                border: "1px solid rgba(43, 23, 25, 0.1)",
                transform: "rotate(-5.2deg)",
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                gap: 4,
                cursor: "pointer",
                textAlign: "left",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              {frames.map((frame, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <div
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
                              ? "grayscale(0%) saturate(1.16) contrast(1.04) sepia(0.08) brightness(1.01)"
                              : "grayscale(100%) contrast(1.1) brightness(0.96)",
                            transition: "filter 0.78s cubic-bezier(0.22, 1, 0.36, 1)",
                            display: "block",
                          }}
                        />
                        <span
                          aria-hidden="true"
                          style={{
                            position: "absolute",
                            inset: 0,
                            background:
                              "radial-gradient(circle at 30% 25%, rgba(255, 220, 168, 0.2), rgba(163, 13, 23, 0.06) 85%)",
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
                  <span
                    aria-hidden="true"
                    style={{
                      fontFamily: "var(--ln-print)",
                      fontSize: 8,
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      fontVariantNumeric: "tabular-nums",
                      color: "rgba(99, 73, 76, 0.55)",
                      textAlign: "center",
                    }}
                  >
                    0{i + 1}
                  </span>
                </div>
              ))}

              {/* Crisp camera shutter flash overlay */}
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

              {/* Diagonal masking tape pinning bottom-right of strip */}
              <MaskingTape
                width={108}
                height={28}
                style={{ position: "absolute", right: -14, bottom: -6, transform: "rotate(-40deg)", zIndex: 4 }}
              />
            </button>
          </div>

          {/* Editorial annotation row */}
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 14, alignItems: "center", marginTop: 22, paddingRight: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <span
                style={{
                  fontFamily: "var(--ln-marker)",
                  fontSize: 14.5,
                  lineHeight: 1.15,
                  letterSpacing: "0.02em",
                  color: "#7c1118",
                  paddingLeft: 14,
                  transform: "rotate(-3deg)",
                }}
              >
                a small
                <br />
                memory
              </span>
              <CurvedArrow width={70} style={{ marginTop: 2 }} />
            </div>

            <div style={{ textAlign: "right" }}>
              <p
                style={{
                  fontFamily: "var(--ln-hand)",
                  fontWeight: 600,
                  fontSize: 21,
                  lineHeight: 1.15,
                  color: "#4a393b",
                  margin: 0,
                  transform: "rotate(1.2deg)",
                }}
              >
                {invite.question.map((s) => s.text).join("")}
              </p>
              <SketchHeart size={24} rotate={-10} style={{ margin: "10px 0 0 auto" }} />
            </div>
          </div>

          {/* Bottom corner editorial captions */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 22,
              paddingTop: 12,
              paddingRight: 10,
              borderTop: "1px solid rgba(94, 21, 29, 0.1)",
              fontFamily: "var(--ln-print)",
              fontSize: 10,
              fontWeight: 500,
              letterSpacing: "0.06em",
              color: "#6b5a5c",
            }}
          >
            <span>moments become memories</span>
            <span>memories become stories</span>
          </div>
        </article>
      </div>
    </section>
  );
}
