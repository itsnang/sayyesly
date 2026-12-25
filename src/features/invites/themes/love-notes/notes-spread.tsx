"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { CurvedArrow, MaskingTape, MetalBinderClip, Rosebud, SketchHeart } from "./ornaments";
import { COLORS } from "./palette";

type BoothFrame =
  | { kind: "photo"; url: string; alt: string }
  | { kind: "emblem"; label: string; symbol: "heart" | "rose" | "date" };

function collectBoothFrames(invite: PublicInvite): BoothFrame[] {
  const seen = new Set<string>();
  const photos: BoothFrame[] = [];

  const push = (url: string | null | undefined, alt: string) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    photos.push({ kind: "photo", url, alt });
  };

  push(invite.imageUrl, "our photo");
  for (const photo of invite.plan.photos) {
    push(photo.url, photo.alt || photo.caption || "plan photo");
  }
  for (const stop of invite.plan.stops) {
    for (const photo of stop.photos) {
      push(photo.url, photo.alt || photo.caption || stop.title);
    }
  }

  const trimmed = photos.slice(0, 4);
  const fallbacks: BoothFrame[] = [
    { kind: "emblem", label: "02.14", symbol: "date" },
    { kind: "emblem", label: "for you", symbol: "rose" },
    { kind: "emblem", label: "xoxo", symbol: "heart" },
    { kind: "emblem", label: "vol. i", symbol: "heart" },
  ];

  while (trimmed.length < 4) {
    const next = fallbacks[trimmed.length];
    if (next) trimmed.push(next);
    else break;
  }
  return trimmed;
}

/**
 * Page 02 — Layered [LOVE NOTES] Binder Scrapbook Sheet (Ref #2):
 * Kraft backing board + torn top masking tape + realistic silver binder clip +
 * tilted 4-cut photo-booth strip taped diagonally + non-duplicated Creator note.
 */
export function NotesSpread({ invite }: { invite: PublicInvite }) {
  const frames = collectBoothFrames(invite);
  const creatorNote =
    invite.message?.trim() ||
    "We were wandering through the city when we stumbled upon a photo booth. Nothing special was planned, yet somehow those are the days we remember most.";

  return (
    <div style={{ position: "relative", padding: "8px 0 4px" }}>
      {/* Kraft backing board peeking behind the cream sheet (Ref #2!) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "0 -6px -4px -8px",
          borderRadius: 3,
          background: "linear-gradient(145deg, #d7bfa1 0%, #c4a682 100%)",
          backgroundImage: GRAIN,
          transform: "rotate(-1.2deg)",
          boxShadow: "0 18px 40px rgba(18, 2, 5, 0.45)",
        }}
      />

      {/* Torn masking tape holding the top of the sheet onto the kraft board */}
      <MaskingTape
        width={136}
        height={24}
        style={{
          position: "absolute",
          top: -6,
          left: "52%",
          transform: "translateX(-50%) rotate(-1.5deg)",
          zIndex: 5,
        }}
      />

      <article
        style={{
          position: "relative",
          zIndex: 2,
          backgroundColor: COLORS.paper,
          backgroundImage: GRAIN,
          color: COLORS.ink,
          borderRadius: 2,
          padding: "24px 28px 22px 26px",
          minHeight: 530,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 10px 26px rgba(24, 3, 7, 0.25)",
        }}
      >
        {/* Realistic 3D silver binder clip clamping left edge */}
        <MetalBinderClip
          style={{
            position: "absolute",
            left: -17,
            top: "46%",
            zIndex: 6,
            filter: "drop-shadow(2px 4px 6px rgba(20, 4, 8, 0.35))",
          }}
        />

        {/* Punched binder holes on right edge */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 10,
            top: 64,
            bottom: 64,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            pointerEvents: "none",
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: "#54131c",
                boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.48)",
                opacity: 0.72,
              }}
            />
          ))}
        </div>

        {/* Top row: VOL. I and 02.14 */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "var(--ln-mono)",
              fontSize: 11.5,
              letterSpacing: "0.14em",
              color: COLORS.inkSoft,
              paddingRight: 16,
            }}
          >
            <span>VOL. I</span>
            <span>02.14</span>
          </div>

          <h2
            style={{
              margin: "18px 0 0",
              textAlign: "center",
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: "clamp(32px, 9vw, 40px)",
              letterSpacing: "0.06em",
              color: COLORS.burgundyBright,
              lineHeight: 1.02,
            }}
          >
            [LOVE NOTES]
          </h2>

          {/* Creator's note — shown cleanly once */}
          <p
            style={{
              margin: "12px auto 0",
              maxWidth: 296,
              textAlign: "center",
              fontFamily: "var(--ln-sans)",
              fontSize: 13.5,
              lineHeight: 1.56,
              color: COLORS.ink,
              whiteSpace: "pre-line",
            }}
          >
            {creatorNote}
          </p>
        </div>

        {/* Tilted 4-cut photo-booth strip with film strip border + masking tape */}
        <div style={{ position: "relative", margin: "24px 4px 18px", padding: "10px 2px" }}>
          <SketchHeart size={28} rotate={-18} style={{ position: "absolute", left: 4, top: -14, zIndex: 3 }} />
          <SketchHeart size={32} rotate={18} style={{ position: "absolute", right: 16, top: -22, zIndex: 3 }} />

          <div
            style={{
              position: "relative",
              background: "#fffdf9",
              padding: "6px 14px 6px 6px",
              boxShadow: "0 10px 24px rgba(45, 16, 20, 0.24)",
              border: "1px solid rgba(43, 23, 25, 0.14)",
              transform: "rotate(-4.5deg)",
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: 4,
            }}
          >
            {frames.map((frame, i) => (
              <div
                key={i}
                style={{
                  aspectRatio: "3 / 4",
                  background: "#261b1c",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                {frame.kind === "photo" ? (
                  <img
                    src={frame.url}
                    alt={frame.alt}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      filter: "grayscale(68%) contrast(1.08) sepia(10%)",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: i % 2 === 0 ? "#361419" : "#ede3d6",
                      color: i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      padding: 4,
                    }}
                  >
                    {frame.symbol === "rose" ? (
                      <Rosebud width={32} color={i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright} />
                    ) : frame.symbol === "heart" ? (
                      <SketchHeart size={18} color={i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright} />
                    ) : (
                      <span style={{ fontFamily: "var(--ln-serif)", fontStyle: "italic", fontSize: 16 }}>♥</span>
                    )}
                    <span style={{ fontFamily: "var(--ln-mono)", fontSize: 8.5, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      {frame.label}
                    </span>
                  </div>
                )}
              </div>
            ))}

            {/* Photobooth vertical edge stamp */}
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                right: 3,
                top: "50%",
                transform: "translateY(-50%) rotate(90deg)",
                fontFamily: "var(--ln-mono)",
                fontSize: 7,
                letterSpacing: "0.18em",
                color: COLORS.inkSoft,
                opacity: 0.65,
                whiteSpace: "nowrap",
              }}
            >
              02·14 FILM
            </span>

            {/* Diagonal masking tape over bottom-right corner */}
            <MaskingTape
              width={110}
              height={28}
              style={{
                position: "absolute",
                right: -24,
                bottom: -10,
                transform: "rotate(-36deg)",
                zIndex: 4,
              }}
            />
          </div>
        </div>

        {/* Handwritten margin annotation — distinct editorial whisper, never duplicating the note */}
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: 14,
              alignItems: "center",
              paddingRight: 16,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <span
                style={{
                  fontFamily: "var(--ln-hand)",
                  fontWeight: 700,
                  fontSize: 20,
                  lineHeight: 1.02,
                  color: COLORS.burgundyBright,
                  transform: "rotate(-4deg)",
                  paddingLeft: 18,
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
                  fontFamily: "var(--ln-serif)",
                  fontStyle: "italic",
                  fontSize: 14.5,
                  lineHeight: 1.38,
                  color: COLORS.inkSoft,
                  margin: 0,
                  transform: "rotate(1.4deg)",
                }}
              >
                p.s. turn the page — I picked a song &amp; a plan for us.
              </p>
              <SketchHeart size={24} rotate={-10} style={{ margin: "8px 0 0 auto" }} />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 18,
              paddingTop: 10,
              borderTop: "1px dashed rgba(107, 71, 75, 0.22)",
              fontFamily: "var(--ln-sans)",
              fontSize: 10.5,
              color: COLORS.inkSoft,
              paddingRight: 16,
            }}
          >
            <span>moments become memories</span>
            <span>memories become stories</span>
          </div>
        </div>
      </article>
    </div>
  );
}
