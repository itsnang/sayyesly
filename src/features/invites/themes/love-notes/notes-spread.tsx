"use client";

import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { CurvedArrow, MaskingTape, Rosebud, SketchHeart } from "./ornaments";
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
 * Spread 1: The [LOVE NOTES] cream zine sheet with binder holes, silver clip,
 * Creator's note, tilted 4-cut photo-booth strip taped with masking tape, and
 * hand-drawn burgundy hearts.
 */
export function NotesSpread({ invite }: { invite: PublicInvite }) {
  const frames = collectBoothFrames(invite);

  return (
    <article
      style={{
        position: "relative",
        backgroundColor: COLORS.paper,
        backgroundImage: GRAIN,
        color: COLORS.ink,
        borderRadius: 4,
        padding: "22px 26px 22px 24px",
        boxShadow: "0 18px 42px rgba(24, 3, 7, 0.42), 6px 8px 0 rgba(235, 212, 207, 0.25)",
        overflow: "hidden",
      }}
    >
      {/* Silver binder clip accent on left edge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: -4,
          top: "47%",
          width: 14,
          height: 44,
          borderRadius: "0 4px 4px 0",
          background: "linear-gradient(90deg, #9f9c9a, #e2dfdd 55%, #b3afac)",
          boxShadow: "2px 2px 6px rgba(0, 0, 0, 0.25)",
          border: "1px solid rgba(60, 52, 50, 0.22)",
        }}
      />

      {/* Punched binder holes on right edge */}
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
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              background: COLORS.burgundyDeep,
              boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.45)",
              opacity: 0.78,
            }}
          />
        ))}
      </div>

      {/* Top row: VOL. I and 02.14 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "var(--ln-mono)",
          fontSize: 12,
          letterSpacing: "0.14em",
          color: COLORS.inkSoft,
          paddingRight: 14,
        }}
      >
        <span>VOL. I</span>
        <span>02.14</span>
      </div>

      {/* [LOVE NOTES] title */}
      <h2
        style={{
          margin: "20px 0 0",
          textAlign: "center",
          fontFamily: "var(--ln-hand)",
          fontWeight: 700,
          fontSize: "clamp(30px, 8.5vw, 38px)",
          letterSpacing: "0.06em",
          color: COLORS.burgundyBright,
          lineHeight: 1.05,
        }}
      >
        [LOVE NOTES]
      </h2>

      {/* Creator's note */}
      <p
        style={{
          margin: "12px auto 0",
          maxWidth: 300,
          textAlign: "center",
          fontFamily: "var(--ln-sans)",
          fontSize: 13.5,
          lineHeight: 1.55,
          color: COLORS.ink,
          whiteSpace: "pre-line",
        }}
      >
        {invite.message?.trim() || "I saved a little page for us — just a few things I’ve been wanting to share with you."}
      </p>

      {/* Tilted 4-cut photo-booth strip + floating sketchy hearts + masking tape */}
      <div style={{ position: "relative", margin: "28px 2px 24px", padding: "10px 4px" }}>
        <SketchHeart
          size={28}
          rotate={-18}
          style={{ position: "absolute", left: 6, top: -12, zIndex: 2 }}
        />
        <SketchHeart
          size={30}
          rotate={16}
          style={{ position: "absolute", right: 16, top: -22, zIndex: 2 }}
        />

        <div
          style={{
            position: "relative",
            background: "#ffffff",
            padding: "6px 6px 8px",
            boxShadow: "0 8px 20px rgba(45, 16, 20, 0.2)",
            border: "1px solid rgba(43, 23, 25, 0.12)",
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
                    filter: "grayscale(35%) contrast(1.06) sepia(12%)",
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
                    <Rosebud width={34} color={i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright} />
                  ) : frame.symbol === "heart" ? (
                    <SketchHeart size={20} color={i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright} />
                  ) : (
                    <span style={{ fontFamily: "var(--ln-serif)", fontStyle: "italic", fontSize: 16 }}>♥</span>
                  )}
                  <span style={{ fontFamily: "var(--ln-mono)", fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    {frame.label}
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* Diagonal masking tape over bottom-right corner */}
          <MaskingTape
            style={{
              position: "absolute",
              right: -22,
              bottom: -8,
              transform: "rotate(-36deg)",
              zIndex: 4,
            }}
          />
        </div>
      </div>

      {/* Annotation row: "a small memory" + curved arrow + right-side romantic caption */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          gap: 12,
          alignItems: "center",
          marginTop: 18,
          paddingRight: 12,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <span
            style={{
              fontFamily: "var(--ln-hand)",
              fontWeight: 700,
              fontSize: 19,
              lineHeight: 1.05,
              color: COLORS.burgundyBright,
              transform: "rotate(-3deg)",
              paddingLeft: 18,
            }}
          >
            a small
            <br />
            memory
          </span>
          <CurvedArrow width={72} style={{ marginTop: 2 }} />
        </div>

        <div style={{ textAlign: "right", position: "relative" }}>
          <p
            style={{
              fontFamily: "var(--ln-sans)",
              fontSize: 12,
              lineHeight: 1.45,
              color: COLORS.inkSoft,
              margin: 0,
              transform: "rotate(1.5deg)",
            }}
          >
            Nothing special was planned, yet somehow those are the days we remember most.
          </p>
          <SketchHeart size={24} rotate={-10} style={{ margin: "10px 0 0 auto" }} />
        </div>
      </div>

      {/* Bottom editorial footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          marginTop: 20,
          paddingTop: 12,
          borderTop: "1px dashed rgba(107, 71, 75, 0.22)",
          fontFamily: "var(--ln-sans)",
          fontSize: 11,
          color: COLORS.inkSoft,
          paddingRight: 12,
        }}
      >
        <span>moments become memories</span>
        <span>memories become stories</span>
      </div>
    </article>
  );
}
