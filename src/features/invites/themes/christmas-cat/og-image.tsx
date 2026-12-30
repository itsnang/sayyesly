import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { OG_IMAGE_SIZE, type OgImageInput } from "../types";
import { COLORS } from "./palette";

const GRID = 26;
const sizeForQuestion = (text: string) => (text.length > 56 ? 62 : text.length > 34 ? 76 : 90);

/** Christmas Cat's 1200×630 link preview: the real cutout kitten photo wearing a plush Santa hat on snow-cream grid paper. Never shows recipientName. */
export async function renderChristmasCatOgImage({ question }: OgImageInput) {
  const [caveat, architectsDaughter, cat] = await Promise.all([
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "assets/ArchitectsDaughter-Regular.ttf")),
    readFile(join(process.cwd(), "public/cat-nobg.png"), "base64"),
  ]);

  const plainQuestion = question.map((s) => s.text).join("").trim();
  const fontSize = sizeForQuestion(plainQuestion);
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
        {verticals.map((x) => (
          <div key={`v${x}`} style={{ position: "absolute", left: x, top: 0, width: 1, height: OG_IMAGE_SIZE.height, background: COLORS.grid, display: "flex" }} />
        ))}
        {horizontals.map((y) => (
          <div key={`h${y}`} style={{ position: "absolute", left: 0, top: y, width: OG_IMAGE_SIZE.width, height: 1, background: COLORS.grid, display: "flex" }} />
        ))}

        {/* Soft winter frost & warm hearth wash */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, rgba(237, 244, 247, 0.85) 0%, rgba(251, 246, 238, 0) 50%, rgba(249, 234, 230, 0.75) 100%)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            height: "100%",
            padding: "0 72px",
          }}
        >
          {/* Real cutout kitten with plush Santa hat perched on top */}
          <div style={{ position: "relative", width: 356, height: 365, marginRight: 58, display: "flex" }}>
            <img src={`data:image/png;base64,${cat}`} alt="" width={356} height={365} />
            <svg width="222" height="142" viewBox="0 0 220 140" style={{ position: "absolute", top: -36, left: 74 }}>
              <defs>
                <linearGradient id="og-velvet" x1="15%" y1="10%" x2="85%" y2="90%">
                  <stop offset="0%" stopColor="#df453f" />
                  <stop offset="55%" stopColor="#be2925" />
                  <stop offset="100%" stopColor="#8d1916" />
                </linearGradient>
                <linearGradient id="og-fluff" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="70%" stopColor="#f7f1e7" />
                  <stop offset="100%" stopColor="#e5dacb" />
                </linearGradient>
              </defs>
              <path
                d="M28 95 C 34 32, 92 6, 148 22 C 174 30, 192 52, 196 76 C 174 70, 158 55, 138 56 C 118 57, 132 76, 152 94 Z"
                fill="url(#og-velvet)"
              />
              <path
                d="M22 92 C 20 80, 32 74, 44 77 C 54 71, 70 71, 82 75 C 94 70, 112 71, 124 76 C 138 73, 154 76, 158 88 C 161 98, 152 108, 138 106 C 122 109, 102 108, 86 106 C 68 109, 48 109, 34 105 C 23 104, 20 98, 22 92 Z"
                fill="url(#og-fluff)"
              />
              <circle cx="195" cy="80" r="17" fill="#f8f3eb" />
            </svg>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                fontFamily: "Caveat",
                fontSize,
                lineHeight: 1.08,
                color: COLORS.ink,
                maxWidth: 640,
              }}
            >
              {question.flatMap((segment, i) =>
                segment.text
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((word, j) => (
                    <span
                      key={`${i}-${j}`}
                      style={{
                        marginRight: 18,
                        paddingBottom: segment.emphasis ? 6 : 0,
                        borderBottom: segment.emphasis ? `4px solid ${COLORS.accent}` : "none",
                        color: segment.emphasis ? COLORS.accent : COLORS.ink,
                      }}
                    >
                      {word}
                    </span>
                  )),
              )}
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: "Architects Daughter",
                fontSize: 24,
                color: COLORS.inkSoft,
                marginTop: 42,
              }}
            >
              {`${SITE_TITLE} · two buttons · one slips on ice`}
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
      ],
    },
  );
}
