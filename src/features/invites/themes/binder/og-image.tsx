import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { KHMER_OG_FONT, loadKhmerOgFonts } from "../shared/og-fonts";
import { OG_IMAGE_SIZE } from "../types";
import { COLORS } from "./palette";

/**
 * Binder's link preview: a non-spoiler closed spiral-notebook cover tease.
 * Never reveals the Stops, question, or Recipient's name before they flip inside.
 */
export async function renderBinderOgImage() {
  const [hand, note, khmerFonts] = await Promise.all([
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "assets/ArchitectsDaughter-Regular.ttf")),
    loadKhmerOgFonts(),
  ]);

  // Silver wire coils down the notebook's left edge.
  const coil = (y: number) => (
    <div
      key={y}
      style={{
        position: "absolute",
        left: 52,
        top: y,
        width: 52,
        height: 16,
        borderRadius: 8,
        border: "4px solid #a9a9a9",
        display: "flex",
      }}
    />
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: COLORS.board,
          padding: "44px 74px 40px 76px",
        }}
      >
        {/* Cream pages peeking out behind the chipboard cover */}
        <div
          style={{
            position: "absolute",
            top: 52,
            right: 58,
            bottom: 48,
            width: 36,
            background: COLORS.paper,
            borderRadius: "0 16px 16px 0",
            border: "2px solid #ccc4b6",
            display: "flex",
          }}
        />

        {/* Chipboard hard cover */}
        <div
          style={{
            position: "relative",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: COLORS.cover,
            border: `3px solid ${COLORS.coverEdge}`,
            borderRadius: "4px 18px 18px 4px",
            boxShadow: "0 8px 22px rgba(0,0,0,0.22)",
            padding: "44px 68px 44px 96px",
          }}
        >
          {/* Top label strip + edition stamp */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: `ArchitectsDaughter, ${KHMER_OG_FONT}`,
            }}
          >
            <span
              style={{
                background: COLORS.ink,
                color: COLORS.paper,
                padding: "6px 16px",
                fontSize: 20,
                letterSpacing: 2,
              }}
            >
              {SITE_TITLE}
            </span>
            <span
              style={{
                fontSize: 19,
                letterSpacing: 2,
                color: COLORS.paper,
              }}
            >
              NO. 01
            </span>
          </div>

          {/* Center taped index card with the non-spoiler tease */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                background: COLORS.paper,
                padding: "36px 56px 32px",
                borderRadius: 6,
                boxShadow: "0 6px 16px rgba(31,28,26,0.18)",
                position: "relative",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 14,
                  fontFamily: `Caveat, ${KHMER_OG_FONT}`,
                  fontWeight: 700,
                  fontSize: 72,
                  lineHeight: 1.05,
                  color: COLORS.ink,
                }}
              >
                <span>chapters</span>
                <span
                  style={{
                    background: COLORS.sage,
                    color: COLORS.ink,
                    padding: "2px 18px",
                  }}
                >
                  planned
                </span>
                <span>for you</span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  fontFamily: `Caveat, ${KHMER_OG_FONT}`,
                  fontWeight: 700,
                  fontSize: 38,
                  color: COLORS.blue,
                  marginTop: 18,
                }}
              >
                <span>flip inside to read</span>
                <svg width="30" height="20" viewBox="0 0 30 20">
                  <path
                    d="M2 10 C10 10 18 9 26 10 M19 4 L27 10 L19 16"
                    fill="none"
                    stroke={COLORS.blue}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Bottom ticket stub & notebook cue */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: `ArchitectsDaughter, ${KHMER_OG_FONT}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 20,
                color: COLORS.paper,
              }}
            >
              <span>a plan, page by page</span>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
                  fill={COLORS.paper}
                />
              </svg>
            </div>
            <span
              style={{
                background: COLORS.mint,
                color: COLORS.accent,
                border: `2px dashed ${COLORS.accent}`,
                padding: "6px 18px",
                fontSize: 18,
                letterSpacing: 1.5,
              }}
            >
              ADMIT TWO
            </span>
          </div>
        </div>

        {Array.from({ length: 18 }, (_, i) => coil(64 + i * 30))}
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Caveat", data: hand, style: "normal", weight: 700 },
        { name: "ArchitectsDaughter", data: note, style: "normal", weight: 400 },
        ...khmerFonts,
      ],
    },
  );
}
