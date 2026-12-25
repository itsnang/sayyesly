import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { KHMER_OG_FONT, loadKhmerOgFonts } from "../shared/og-fonts";
import { OG_IMAGE_SIZE } from "../types";
import { COLORS } from "./palette";

/**
 * Envelope's link preview: a non-spoiler sealed envelope curiosity card.
 * Never reveals the question or the Recipient's name before they tap to open.
 */
export async function renderEnvelopeOgImage() {
  const [marker, print, khmerFonts] = await Promise.all([
    readFile(join(process.cwd(), "assets/Mansalva-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Geist-Regular.ttf")),
    loadKhmerOgFonts(),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          background: COLORS.table,
          padding: "42px 60px 38px",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: `Geist, ${KHMER_OG_FONT}`,
            fontSize: 16,
            letterSpacing: 3,
            color: COLORS.graphite,
            textTransform: "uppercase",
          }}
        >
          <span>{SITE_TITLE}</span>
          <span>sealed invite</span>
        </div>

        {/* Hand-drawn sun & star doodles flanking the envelope */}
        <svg width="96" height="96" viewBox="0 0 64 64" style={{ position: "absolute", left: 84, top: 126 }}>
          <circle cx="32" cy="33" r="11" fill={COLORS.sun} />
          <path
            d="M32 6v9M32 51v8M6 33h9M50 33h8M13 13l6 6M45 46l6 6M13 53l6-6M46 19l5-5"
            stroke={COLORS.graphite}
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <svg width="40" height="40" viewBox="0 0 24 24" style={{ position: "absolute", right: 126, top: 142 }}>
          <path
            d="M12 2.5l2.6 6.1 6.6.5-5 4.3 1.6 6.5L12 16.4l-5.8 3.5 1.6-6.5-5-4.3 6.6-.5z"
            fill={COLORS.sky}
            stroke={COLORS.ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
        <svg width="32" height="32" viewBox="0 0 24 24" style={{ position: "absolute", left: 160, bottom: 132 }}>
          <path
            d="M12 2.5l2.6 6.1 6.6.5-5 4.3 1.6 6.5L12 16.4l-5.8 3.5 1.6-6.5-5-4.3 6.6-.5z"
            fill={COLORS.petal}
            stroke={COLORS.ink}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>

        {/* Centerpiece: sealed handmade envelope + curiosity headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
          }}
        >
          <svg width="430" height="278" viewBox="0 0 430 278">
            {/* Soft shadow under envelope */}
            <ellipse cx="215" cy="264" rx="188" ry="12" fill="rgba(90,68,36,0.16)" />

            {/* Envelope base */}
            <rect
              x="25"
              y="18"
              width="380"
              height="236"
              rx="6"
              fill={COLORS.envelope}
              stroke={COLORS["paper-deep"]}
              strokeWidth="2"
            />

            {/* Side & bottom folded pocket */}
            <polygon points="25,18 215,148 405,18 405,254 25,254" fill={COLORS.envelope} />
            <polygon
              points="25,254 185,126 215,112 245,126 405,254"
              fill={COLORS["envelope-front"]}
              stroke={COLORS["paper-deep"]}
              strokeWidth="1.6"
            />

            {/* Closed top triangular flap */}
            <polygon
              points="25,18 405,18 228,158 215,164 202,158"
              fill={COLORS["envelope-flap"]}
              stroke={COLORS["paper-deep"]}
              strokeWidth="1.8"
            />

            {/* Decorative floral wax seal keeping the letter closed */}
            <circle cx="215" cy="156" r="24" fill={COLORS.petal} stroke={COLORS.ink} strokeWidth="2" />
            <circle cx="215" cy="156" r="15" fill={COLORS.diary} stroke={COLORS.ink} strokeWidth="1.2" />
            <circle cx="215" cy="156" r="4.5" fill={COLORS.sun} stroke={COLORS.ink} strokeWidth="1.2" />
          </svg>

          <div
            style={{
              fontFamily: `Mansalva, ${KHMER_OG_FONT}`,
              fontSize: 54,
              lineHeight: 1.15,
              color: COLORS.ink,
              marginTop: 12,
            }}
          >
            a sealed letter for you
          </div>

          <div
            style={{
              fontFamily: `Geist, ${KHMER_OG_FONT}`,
              fontSize: 17,
              letterSpacing: 3.2,
              textTransform: "uppercase",
              color: COLORS.graphite,
              marginTop: 10,
            }}
          >
            tap to open
          </div>
        </div>

        {/* Little daisy meadow along the bottom */}
        <svg width="260" height="44" viewBox="0 0 170 40" style={{ alignSelf: "center" }}>
          <path d="M4 38c30-2 130-2 162 0" stroke={COLORS.graphite} strokeWidth="1.1" fill="none" />
          {[COLORS.sky, COLORS.petal, COLORS.sun, COLORS.petal, COLORS.sky].map((color, i) => {
            const x = 20 + i * 32;
            const top = 10 + (i % 2) * 5;
            return (
              <g key={i}>
                <path
                  d={`M${x} 37C${x - 1} 30 ${x + 1} 22 ${x} ${top + 5}`}
                  stroke={COLORS["leaf-ink"]}
                  strokeWidth="1.1"
                  fill="none"
                />
                <circle cx={x} cy={top} r="5.5" fill={color} stroke={COLORS.ink} strokeWidth="1" />
                <circle cx={x} cy={top} r="1.3" fill={COLORS.ink} />
              </g>
            );
          })}
        </svg>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Mansalva", data: marker, style: "normal", weight: 400 },
        { name: "Geist", data: print, style: "normal", weight: 400 },
        ...khmerFonts,
      ],
    },
  );
}
