import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { KHMER_OG_FONT, loadKhmerOgFonts } from "../shared/og-fonts";
import { OG_IMAGE_SIZE } from "../types";
import { COLORS } from "./palette";

/**
 * Love Notes 1200×630 non-spoiler link preview: blush-velvet envelope with a
 * glossy burgundy wax seal, vintage stamp, and sayyesly branding.
 * Never reveals the Recipient's name or the question before they break the seal.
 */
export async function renderLoveNotesOgImage() {
  const [caveat, architectsDaughter, geist, khmerFonts, stampBytes] = await Promise.all([
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "assets/ArchitectsDaughter-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Geist-Regular.ttf")),
    loadKhmerOgFonts(),
    readFile(join(process.cwd(), "public/themes/love-notes/stamp-roses.png")),
  ]);
  const stampDataUri = `data:image/png;base64,${stampBytes.toString("base64")}`;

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
          background: COLORS.blushBg,
          padding: "38px 56px 36px",
        }}
      >
        {/* Subtle editorial inner border */}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 22,
            right: 22,
            bottom: 22,
            border: "1.5px solid rgba(125, 20, 33, 0.18)",
            borderRadius: 12,
            display: "flex",
          }}
        />

        {/* Top bar: sayyesly + VOL. I · 02.14 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: `Geist, ${KHMER_OG_FONT}`,
            fontSize: 16,
            letterSpacing: 3.2,
            color: COLORS.inkSoft,
            textTransform: "uppercase",
          }}
        >
          <span>{SITE_TITLE}</span>
          <span>VOL. I · 02.14</span>
        </div>

        {/* Floating sketchy burgundy hearts */}
        <svg width="46" height="46" viewBox="0 0 44 44" style={{ position: "absolute", left: 108, top: 152 }}>
          <path
            d="M22 37 C17 32, 8 24, 9 15 C9.5 10, 14 7.5, 18.5 10 C20.5 11.2, 21.6 13.5, 22.3 16 C23.2 12.8, 25.4 9.5, 29 9 C33.5 8.5, 36.5 12.5, 35.5 17.5 C34.5 24, 26.5 32, 22 37 Z"
            fill={COLORS.burgundyBright}
          />
        </svg>
        <svg width="38" height="38" viewBox="0 0 44 44" style={{ position: "absolute", right: 120, top: 166 }}>
          <path
            d="M22 37 C17 32, 8 24, 9 15 C9.5 10, 14 7.5, 18.5 10 C20.5 11.2, 21.6 13.5, 22.3 16 C23.2 12.8, 25.4 9.5, 29 9 C33.5 8.5, 36.5 12.5, 35.5 17.5 C34.5 24, 26.5 32, 22 37 Z"
            fill={COLORS.burgundy}
          />
        </svg>
        <svg width="32" height="32" viewBox="0 0 44 44" style={{ position: "absolute", left: 182, bottom: 138 }}>
          <path
            d="M22 37 C17 32, 8 24, 9 15 C9.5 10, 14 7.5, 18.5 10 C20.5 11.2, 21.6 13.5, 22.3 16 C23.2 12.8, 25.4 9.5, 29 9 C33.5 8.5, 36.5 12.5, 35.5 17.5 C34.5 24, 26.5 32, 22 37 Z"
            fill={COLORS.velvetDeep}
          />
        </svg>

        {/* Centerpiece: Blush-rose velvet envelope + burgundy wax seal */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            flex: 1,
          }}
        >
          <div style={{ position: "relative", width: 450, height: 292, display: "flex" }}>
            <svg width="450" height="292" viewBox="0 0 450 292">
              {/* Soft shadow */}
              <ellipse cx="225" cy="276" rx="190" ry="12" fill="rgba(89, 17, 27, 0.16)" />

              {/* Envelope base */}
              <rect x="35" y="24" width="380" height="236" rx="10" fill={COLORS.velvetMid} />

              {/* Cream card edge peeking faintly */}
              <rect x="64" y="18" width="322" height="60" rx="4" fill={COLORS.cream} />

              {/* Left, right, bottom velvet pocket folds */}
              <polygon points="35,24 225,152 35,260" fill={COLORS.velvet} />
              <polygon points="415,24 225,152 415,260" fill={COLORS.velvet} />
              <polygon
                points="35,260 194,132 225,116 256,132 415,260"
                fill={COLORS.velvetHighlight}
                stroke="rgba(125, 20, 33, 0.16)"
                strokeWidth="1.5"
              />

              {/* Closed top triangular flap */}
              <polygon
                points="35,24 415,24 238,164 225,172 212,164"
                fill={COLORS.velvet}
                stroke="rgba(125, 20, 33, 0.18)"
                strokeWidth="1.5"
              />

              {/* Delicate crimson bow on right flap */}
              <g transform="translate(344, 152)" fill="none" stroke={COLORS.burgundyBright} strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 14 C12 6, 4 7, 6 13 C8 17, 14 16, 18 14 Z" />
                <path d="M18 14 C24 6, 32 7, 30 13 C28 17, 22 16, 18 14 Z" />
                <path d="M17 16 L13 30 M19 16 L24 30" />
              </g>

              {/* Glossy deep burgundy wax seal */}
              <circle cx="225" cy="166" r="32" fill={COLORS.wax} stroke={COLORS.waxDark} strokeWidth="2.5" />
              <circle cx="225" cy="166" r="23" fill="none" stroke="rgba(255, 224, 228, 0.35)" strokeWidth="1.8" />
              <path
                d="M225 178 C223 176, 212 168, 212 161 C212 156, 216 153, 220 154 C222.5 154.8, 224 156.8, 225 158.6 C226 156.8, 227.5 154.8, 230 154 C234 153, 238 156, 238 161 C238 168, 227 176, 225 178 Z"
                fill="none"
                stroke="rgba(255, 224, 228, 0.72)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Vintage hand-drawn floral stamp tucked at top-right */}
            <div
              style={{
                position: "absolute",
                right: 24,
                top: 26,
                width: 62,
                height: 74,
                background: COLORS.cream,
                border: "2px dotted rgba(125, 20, 33, 0.34)",
                padding: 5,
                display: "flex",
                transform: "rotate(12deg)",
                boxShadow: "0 6px 16px rgba(64, 14, 20, 0.2)",
              }}
            >
              <img
                src={stampDataUri}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>

          <div
            style={{
              fontFamily: `Caveat, ${KHMER_OG_FONT}`,
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              color: COLORS.burgundyDeep,
              marginTop: 6,
            }}
          >
            a sealed love note for you
          </div>

          <div
            style={{
              fontFamily: `Architects Daughter, ${KHMER_OG_FONT}`,
              fontSize: 17,
              letterSpacing: 2.8,
              textTransform: "uppercase",
              color: COLORS.burgundyBright,
              marginTop: 10,
            }}
          >
            tap to break the wax seal
          </div>
        </div>

        {/* Bottom footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: `Architects Daughter, ${KHMER_OG_FONT}`,
            fontSize: 14,
            letterSpacing: 2,
            color: COLORS.inkSoft,
            textTransform: "uppercase",
          }}
        >
          <span>secret admirer society</span>
          <span>[love notes]</span>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Caveat", data: caveat, style: "normal", weight: 700 },
        { name: "Architects Daughter", data: architectsDaughter, style: "normal", weight: 400 },
        { name: "Geist", data: geist, style: "normal", weight: 400 },
        ...khmerFonts,
      ],
    },
  );
}
