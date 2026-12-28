import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { hasKhmerText, KHMER_OG_FONT, loadKhmerOgFonts } from "../shared/og-fonts";
import { OG_IMAGE_SIZE, type OgImageInput } from "../types";
import { COLORS } from "./palette";

const GRID = 26;

function questionFontSize(length: number, isKhmer: boolean): number {
  if (isKhmer) {
    if (length <= 24) return 58;
    if (length <= 48) return 46;
    if (length <= 85) return 38;
    return 30;
  }
  if (length <= 26) return 82;
  if (length <= 52) return 66;
  if (length <= 88) return 50;
  if (length <= 116) return 42;
  return 36;
}

type Token = {
  text: string;
  emphasis: boolean;
  /** Trailing punctuation attached flush without wrapping onto an orphan line (e.g. `?` after `*valentine*`). */
  trailing: string;
};

/** Splits segments into wrappable word tokens while keeping trailing punctuation attached to its preceding word. */
function tokenizeQuestion(question: OgImageInput["question"]): Token[] {
  const tokens: Token[] = [];
  for (const segment of question) {
    const startsWithSpace = /^\s/.test(segment.text);
    const words = segment.text.split(/\s+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      if (!word) continue;
      const attachLeft = i === 0 && !startsWithSpace && tokens.length > 0 && /^[.,!?;:)\]]+$/.test(word);
      const prev = tokens[tokens.length - 1];
      if (attachLeft && prev) {
        prev.trailing += word;
      } else {
        tokens.push({ text: word, emphasis: segment.emphasis, trailing: "" });
      }
    }
  }
  return tokens;
}

/** Approximates visual column count so non-spacing Khmer marks don't over-widen underlines. */
function visualUnits(text: string): number {
  const withoutCombining = text
    .replace(/\u17D2[\u1780-\u17A2]/g, "")
    .replace(/[\u17B7-\u17BD\u17C6\u17C9-\u17D3\u17DD]/g, "");
  return Math.max(1, withoutCombining.length);
}

/**
 * Valentine Kitten's 1200×630 link preview: the real cutout kitten dressed with
 * miniature feathered Cupid wings & red velvet heart headband on rose-blush
 * graph-notebook paper. Supports dynamic question scaling up to 140 chars and
 * Khmer fallback. Never shows recipientName.
 */
export async function renderValentineKittenOgImage({ question }: OgImageInput) {
  const plainText = question
    .map((s) => s.text)
    .join("")
    .trim();
  const isKhmer = hasKhmerText(plainText);
  const fontSize = questionFontSize(plainText.length, isKhmer);
  const lineHeight = isKhmer ? 1.38 : 1.12;
  const wordGapX = Math.max(8, Math.round(fontSize * 0.2));
  const wordGapY = Math.max(8, Math.round(fontSize * 0.16));
  const underlineHeight = Math.max(8, Math.round(fontSize * 0.15));
  const tokens = tokenizeQuestion(question);

  const [caveat, architectsDaughter, khmerFonts, cat] = await Promise.all([
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "assets/ArchitectsDaughter-Regular.ttf")),
    loadKhmerOgFonts(),
    readFile(join(process.cwd(), "public/cat-nobg.png"), "base64"),
  ]);

  const verticals = Array.from({ length: Math.ceil(OG_IMAGE_SIZE.width / GRID) }, (_, i) => i * GRID);
  const horizontals = Array.from({ length: Math.ceil(OG_IMAGE_SIZE.height / GRID) }, (_, i) => i * GRID);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: COLORS.paper,
        }}
      >
        {/* Rose graph-notebook grid */}
        {verticals.map((x) => (
          <div
            key={`v${x}`}
            style={{ position: "absolute", left: x, top: 0, width: 1, height: OG_IMAGE_SIZE.height, background: COLORS.grid, display: "flex" }}
          />
        ))}
        {horizontals.map((y) => (
          <div
            key={`h${y}`}
            style={{ position: "absolute", left: 0, top: y, width: OG_IMAGE_SIZE.width, height: 1, background: COLORS.grid, display: "flex" }}
          />
        ))}

        {/* Soft rose-blush paper wash */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, rgba(255, 214, 226, 0.56) 0%, rgba(253, 242, 244, 0) 52%, rgba(248, 208, 219, 0.5) 100%)",
            display: "flex",
          }}
        />

        {/* Floating delicate rose & crimson paper hearts */}
        <svg width="26" height="26" viewBox="0 0 28 28" style={{ position: "absolute", left: 56, top: 52 }}>
          <path
            d="M14 24.2 C10.4 20.9, 4 15.6, 4.4 9.8 C4.7 6.1, 7.8 4.2, 10.8 5.4 C12.4 6.1, 13.4 7.5, 14 9 C14.6 7.5, 15.6 6.1, 17.2 5.4 C20.2 4.2, 23.3 6.1, 23.6 9.8 C24 15.6, 17.6 20.9, 14 24.2 Z"
            fill={COLORS.rose}
            opacity="0.55"
          />
        </svg>
        <svg width="20" height="20" viewBox="0 0 28 28" style={{ position: "absolute", right: 78, bottom: 72 }}>
          <path
            d="M14 24.2 C10.4 20.9, 4 15.6, 4.4 9.8 C4.7 6.1, 7.8 4.2, 10.8 5.4 C12.4 6.1, 13.4 7.5, 14 9 C14.6 7.5, 15.6 6.1, 17.2 5.4 C20.2 4.2, 23.3 6.1, 23.6 9.8 C24 15.6, 17.6 20.9, 14 24.2 Z"
            fill={COLORS.accent}
            opacity="0.45"
          />
        </svg>
        <svg width="18" height="18" viewBox="0 0 28 28" style={{ position: "absolute", left: 454, top: 76 }}>
          <path
            d="M14 24.2 C10.4 20.9, 4 15.6, 4.4 9.8 C4.7 6.1, 7.8 4.2, 10.8 5.4 C12.4 6.1, 13.4 7.5, 14 9 C14.6 7.5, 15.6 6.1, 17.2 5.4 C20.2 4.2, 23.3 6.1, 23.6 9.8 C24 15.6, 17.6 20.9, 14 24.2 Z"
            fill="none"
            stroke={COLORS.accent}
            strokeWidth="2"
            opacity="0.5"
          />
        </svg>

        {/* Subtle brand mark */}
        <div
          style={{
            position: "absolute",
            right: 52,
            top: 36,
            display: "flex",
            alignItems: "center",
            fontFamily: `Architects Daughter, ${KHMER_OG_FONT}`,
            fontSize: 21,
            letterSpacing: 1.4,
            color: COLORS.inkSoft,
          }}
        >
          {SITE_TITLE}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            height: "100%",
            padding: "56px 68px 46px 76px",
          }}
        >
          {/* Cupid Kitten centerpiece: wings behind + cutout kitten + heart headband + Cupid arrow */}
          <div style={{ position: "relative", width: 350, height: 359, marginRight: 62, display: "flex", flexShrink: 0 }}>
            {/* Miniature feathered Cupid wings peeking behind shoulders */}
            <svg width="414" height="194" viewBox="0 0 320 150" style={{ position: "absolute", top: 108, left: -32 }}>
              <path
                d="M118 76 C92 38, 44 16, 14 26 C8 38, 22 52, 46 58 C24 58, 12 69, 20 80 C28 89, 49 88, 66 84 C44 92, 35 104, 46 112 C62 121, 98 106, 118 90 Z"
                fill="#fff6f8"
                stroke="#e4bac5"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M108 78 C86 56, 56 44, 34 45 M106 84 C84 74, 58 72, 38 75 M108 89 C90 92, 70 96, 56 104"
                fill="none"
                stroke="#e8c3ce"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M202 76 C228 38, 276 16, 306 26 C312 38, 298 52, 274 58 C296 58, 308 69, 300 80 C292 89, 271 88, 254 84 C276 92, 285 104, 274 112 C258 121, 222 106, 202 90 Z"
                fill="#fff6f8"
                stroke="#e4bac5"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M212 78 C234 56, 264 44, 286 45 M214 84 C236 74, 262 72, 282 75 M212 89 C230 92, 250 96, 264 104"
                fill="none"
                stroke="#e8c3ce"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Real cutout kitten */}
            <img src={`data:image/png;base64,${cat}`} alt="" width={350} height={359} style={{ position: "relative" }} />

            {/* Red velvet heart-antennae headband */}
            <svg width="196" height="108" viewBox="0 0 220 120" style={{ position: "absolute", top: -52, left: 77 }}>
              <path d="M84 85 C74 66, 62 56, 56 42" fill="none" stroke="#a61c38" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M136 85 C146 66, 158 56, 164 42" fill="none" stroke="#a61c38" strokeWidth="3.4" strokeLinecap="round" />
              <g transform="translate(54 38) rotate(-14)">
                <path
                  d="M0 15 C-11 7, -20 -4, -18 -13 C-16 -21, -7 -23, -1 -17 C0 -16, 0.6 -15, 1 -14 C1.6 -15, 2.2 -16, 3.2 -17 C9 -23, 18 -21, 19 -12 C20 -3, 11 7, 0 15 Z"
                  fill={COLORS.accent}
                />
              </g>
              <g transform="translate(166 38) rotate(14)">
                <path
                  d="M0 15 C-11 7, -20 -4, -18 -13 C-16 -21, -7 -23, -1 -17 C0 -16, 0.6 -15, 1 -14 C1.6 -15, 2.2 -16, 3.2 -17 C9 -23, 18 -21, 19 -12 C20 -3, 11 7, 0 15 Z"
                  fill={COLORS.accent}
                />
              </g>
              <path d="M44 106 C58 76, 162 76, 176 106" fill="none" stroke={COLORS.accentDeep} strokeWidth="8.5" strokeLinecap="round" />
              <g transform="translate(110 83)">
                <path d="M0 0 C-9 -8, -19 -6, -17 1 C-15 7, -6 5, 0 1 Z" fill="#e13455" />
                <path d="M0 0 C9 -8, 19 -6, 17 1 C15 7, 6 5, 0 1 Z" fill={COLORS.accent} />
                <circle cx="0" cy="0.5" r="3.4" fill={COLORS.accentDeep} />
              </g>
            </svg>

            {/* Tiny hovering Cupid arrow */}
            <svg width="68" height="42" viewBox="0 0 64 38" style={{ position: "absolute", top: 32, right: -22 }}>
              <path d="M7 22 L15 15 L19 19 L11 26 Z" fill="#f7b4c4" stroke={COLORS.accent} strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M11 26 L19 19 L23 23 L15 30 Z" fill="#fde3e9" stroke={COLORS.accent} strokeWidth="1.3" strokeLinejoin="round" />
              <line x1="12" y1="24" x2="48" y2="12" stroke={COLORS.gold} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M47 11 L57 8.5 L51 16.5 Z" fill={COLORS.accent} />
            </svg>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              maxWidth: 644,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-start",
                rowGap: wordGapY,
                fontFamily: `Caveat, ${KHMER_OG_FONT}`,
                fontWeight: 700,
                fontSize,
                lineHeight,
                color: COLORS.ink,
              }}
            >
              {tokens.map((token, idx) => {
                const marginLeft = idx === 0 ? 0 : wordGapX;
                return token.emphasis ? (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      marginLeft,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "stretch",
                        color: COLORS.accent,
                      }}
                    >
                      <span>{token.text}</span>
                      <svg
                        width={Math.max(
                          30,
                          Math.round(visualUnits(token.text) * fontSize * (hasKhmerText(token.text) ? 0.56 : 0.31)),
                        )}
                        height={underlineHeight}
                        viewBox="0 0 128 18"
                        preserveAspectRatio="none"
                        style={{ marginTop: -2 }}
                      >
                        <path
                          d="M3 10 C32 16, 62 4, 94 10 C106 12, 114 10, 121 7"
                          fill="none"
                          stroke={COLORS.accent}
                          strokeWidth={3.2}
                          strokeLinecap="round"
                        />
                        <path
                          d="M115 4 L123 7 L117 12"
                          fill="none"
                          stroke={COLORS.accent}
                          strokeWidth={2.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    {token.trailing && <span>{token.trailing}</span>}
                  </div>
                ) : (
                  <span key={idx} style={{ marginLeft }}>
                    {token.text}
                    {token.trailing}
                  </span>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: `Architects Daughter, ${KHMER_OG_FONT}`,
                fontSize: 23,
                color: COLORS.inkSoft,
                marginTop: 34,
              }}
            >
              two buttons · one is shy on feb 14
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Caveat", data: caveat, style: "normal", weight: 700 },
        { name: "Architects Daughter", data: architectsDaughter, style: "normal", weight: 400 },
        ...khmerFonts,
      ],
    },
  );
}
