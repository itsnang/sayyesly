import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { hasKhmerText, KHMER_OG_FONT, loadKhmerOgFonts } from "../shared/og-fonts";
import { OG_IMAGE_SIZE, type OgImageInput } from "../types";

const size = OG_IMAGE_SIZE;

// Matches the graph-paper ground in app/globals.css
const GRID = 26;
const GRID_LINE = "rgba(180,60,110,0.09)";
const PAPER = "#fff5f8";
const INK = "#5e2446";
const INK_SOFT = "#9c5c7e";
const ACCENT = "#e23a7a";

function questionFontSize(length: number, isKhmer: boolean): number {
  if (isKhmer) {
    if (length <= 24) return 58;
    if (length <= 48) return 46;
    if (length <= 85) return 38;
    return 30;
  }
  if (length <= 26) return 80;
  if (length <= 52) return 64;
  if (length <= 88) return 50;
  if (length <= 116) return 42;
  return 36;
}

type Token = {
  text: string;
  emphasis: boolean;
  /** True when the token should sit flush against the previous token (e.g. `,` or `?` right after `*word*`). */
  attachLeft: boolean;
};

/** Splits segments into wrappable word tokens while preserving every emphasised span and punctuation attachment. */
function tokenizeQuestion(question: OgImageInput["question"]): Token[] {
  const tokens: Token[] = [];
  for (const segment of question) {
    const startsWithSpace = /^\s/.test(segment.text);
    const words = segment.text.split(/\s+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      if (!word) continue;
      const attachLeft = i === 0 && !startsWithSpace && tokens.length > 0 && /^[.,!?;:)\]]/.test(word);
      tokens.push({ text: word, emphasis: segment.emphasis, attachLeft });
    }
  }
  return tokens;
}

/** Approximates visual column count so non-spacing Khmer marks & subjoined consonants don't over-widen underlines. */
function visualUnits(text: string): number {
  const withoutCombining = text
    .replace(/\u17D2[\u1780-\u17A2]/g, "")
    .replace(/[\u17B7-\u17BD\u17C6\u17C9-\u17D3\u17DD]/g, "");
  return Math.max(1, withoutCombining.length);
}

export async function renderKittenSoftOgImage({ question }: OgImageInput) {
  const plainText = question
    .map((s) => s.text)
    .join("")
    .trim();
  const isKhmer = hasKhmerText(plainText);
  const fontSize = questionFontSize(plainText.length, isKhmer);
  const lineHeight = isKhmer ? 1.38 : 1.14;
  const wordGapX = Math.max(8, Math.round(fontSize * 0.2));
  const wordGapY = Math.max(8, Math.round(fontSize * 0.16));
  const underlineHeight = Math.max(8, Math.round(fontSize * 0.14));
  const tokens = tokenizeQuestion(question);

  const [caveat, architectsDaughter, khmerFonts, cat] = await Promise.all([
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "assets/ArchitectsDaughter-Regular.ttf")),
    loadKhmerOgFonts(),
    readFile(join(process.cwd(), "public/cat-nobg.png"), "base64"),
  ]);

  const verticals = Array.from({ length: Math.ceil(size.width / GRID) }, (_, i) => i * GRID);
  const horizontals = Array.from({ length: Math.ceil(size.height / GRID) }, (_, i) => i * GRID);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: PAPER,
        }}
      >
        {verticals.map((x) => (
          <div
            key={`v${x}`}
            style={{
              position: "absolute",
              left: x,
              top: 0,
              width: 1,
              height: size.height,
              background: GRID_LINE,
            }}
          />
        ))}
        {horizontals.map((y) => (
          <div
            key={`h${y}`}
            style={{
              position: "absolute",
              left: 0,
              top: y,
              width: size.width,
              height: 1,
              background: GRID_LINE,
            }}
          />
        ))}

        {/* Warm wash, echoing the radial tints on the live page */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, #ffe0ec 0%, rgba(255,224,236,0) 48%)",
          }}
        />

        {/* Subtle brand mark */}
        <div
          style={{
            position: "absolute",
            right: 52,
            top: 38,
            display: "flex",
            alignItems: "center",
            fontFamily: `Architects Daughter, ${KHMER_OG_FONT}`,
            fontSize: 20,
            letterSpacing: 1.5,
            color: INK_SOFT,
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
            padding: "56px 72px 48px",
          }}
        >
          <img
            src={`data:image/png;base64,${cat}`}
            alt=""
            width={340}
            height={349}
            style={{ marginRight: 56, flexShrink: 0 }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              maxWidth: 660,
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
                color: INK,
              }}
            >
              {tokens.map((token, idx) => {
                const marginLeft = idx === 0 || token.attachLeft ? 0 : wordGapX;
                return token.emphasis ? (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "stretch",
                      color: ACCENT,
                      marginLeft,
                    }}
                  >
                    <span>{token.text}</span>
                    <svg
                      width={Math.max(
                        32,
                        Math.round(
                          visualUnits(token.text) * fontSize * (hasKhmerText(token.text) ? 0.62 : 0.42),
                        ),
                      )}
                      height={underlineHeight}
                      viewBox="0 0 120 16"
                      preserveAspectRatio="none"
                      style={{ marginTop: -2 }}
                    >
                      <path
                        d="M3 9 C30 15 60 3 90 9 C103 12 112 10 117 7"
                        fill="none"
                        stroke={ACCENT}
                        strokeWidth={3.2}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                ) : (
                  <span key={idx} style={{ marginLeft }}>
                    {token.text}
                  </span>
                );
              })}
            </div>

            <div
              style={{
                fontFamily: `Architects Daughter, ${KHMER_OG_FONT}`,
                fontSize: 23,
                color: INK_SOFT,
                marginTop: 34,
              }}
            >
              two buttons · one of them runs away
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Caveat", data: caveat, style: "normal", weight: 700 },
        {
          name: "Architects Daughter",
          data: architectsDaughter,
          style: "normal",
          weight: 400,
        },
        ...khmerFonts,
      ],
    },
  );
}
