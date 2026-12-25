"use client";

import type { PublicInvite } from "../../types";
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
  for (const photo of invite.plan.photos) push(photo.url, photo.alt || photo.caption || "plan photo");
  for (const stop of invite.plan.stops) {
    for (const photo of stop.photos) push(photo.url, photo.alt || photo.caption || stop.title);
  }

  const trimmed = photos.slice(0, 4);
  const fallbacks: BoothFrame[] = [
    { kind: "emblem", label: "02.14", symbol: "date" },
    { kind: "emblem", label: "for you", symbol: "rose" },
    { kind: "emblem", label: "love", symbol: "heart" },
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
 * Top section of the Love Notes sheet: quiet VOL. I / 02.14 header,
 * the question in marker, Creator's note in pen, and the tilted 4-cut
 * photo-booth strip taped onto the page.
 */
export function NotesSpread({ invite }: { invite: PublicInvite }) {
  const frames = collectBoothFrames(invite);

  return (
    <section>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "var(--ln-print)",
          fontSize: 10.5,
          fontWeight: 500,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: COLORS.inkSoft,
        }}
      >
        <span>VOL. I</span>
        <span>02.14</span>
      </header>

      <div style={{ textAlign: "center", marginTop: 42 }}>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--ln-marker)",
            fontWeight: 400,
            fontSize: "clamp(34px, 10vw, 48px)",
            lineHeight: 1.1,
            color: COLORS.burgundyDeep,
            textWrap: "balance",
          }}
        >
          {invite.question.map((seg, i) => (
            <span
              key={i}
              style={{
                color: seg.emphasis ? COLORS.burgundyBright : COLORS.burgundyDeep,
                textDecoration: seg.emphasis ? "underline" : undefined,
                textDecorationColor: seg.emphasis ? "rgba(140, 26, 40, 0.35)" : undefined,
                textUnderlineOffset: 6,
              }}
            >
              {seg.text}
            </span>
          ))}
        </h1>

        {invite.message?.trim() && (
          <p
            style={{
              margin: "18px auto 0",
              maxWidth: 400,
              fontFamily: "var(--ln-pen)",
              fontSize: 25,
              lineHeight: 1.25,
              color: COLORS.ink,
              whiteSpace: "pre-line",
            }}
          >
            {invite.message.trim()}
          </p>
        )}
      </div>

      {/* Tilted 4-cut photo-booth strip */}
      <div style={{ position: "relative", margin: "44px auto 12px", maxWidth: 420, padding: "10px 6px" }}>
        <SketchHeart size={24} rotate={-16} style={{ position: "absolute", left: 8, top: -12, zIndex: 3 }} />
        <SketchHeart size={26} rotate={18} style={{ position: "absolute", right: 16, top: -18, zIndex: 3 }} />

        <div
          style={{
            position: "relative",
            background: "#fffdf9",
            padding: 6,
            boxShadow: "0 10px 26px rgba(45, 16, 20, 0.16)",
            border: "1px solid rgba(43, 23, 25, 0.1)",
            transform: "rotate(-3.2deg)",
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
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {frame.kind === "photo" ? (
                <img
                  src={frame.url}
                  alt={frame.alt}
                  style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(65%) contrast(1.06) sepia(8%)", display: "block" }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: i % 2 === 0 ? "#4a0e16" : "#efe5d8",
                    color: i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  {frame.symbol === "rose" ? (
                    <Rosebud width={28} color={i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright} />
                  ) : (
                    <SketchHeart size={16} color={i % 2 === 0 ? COLORS.blushText : COLORS.burgundyBright} />
                  )}
                  <span style={{ fontFamily: "var(--ln-print)", fontSize: 8.5, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    {frame.label}
                  </span>
                </div>
              )}
            </div>
          ))}

          <MaskingTape
            width={102}
            height={24}
            style={{ position: "absolute", right: -18, bottom: -8, transform: "rotate(-34deg)", zIndex: 4 }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 18, paddingLeft: 14 }}>
          <span style={{ fontFamily: "var(--ln-pen)", fontSize: 22, color: COLORS.burgundyBright, lineHeight: 1.05, transform: "rotate(-3deg)" }}>
            a small memory
          </span>
          <CurvedArrow width={58} style={{ marginTop: 4 }} />
        </div>
      </div>
    </section>
  );
}
