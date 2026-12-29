import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/site";
import { KHMER_OG_FONT, loadKhmerOgFonts } from "../shared/og-fonts";
import { OG_IMAGE_SIZE } from "../types";
import { COLORS } from "./palette";

/**
 * Sweet File 1200×630 spoiler-free link preview:
 * Matte charcoal backdrop with stacked dusty slate-blue and butter-yellow
 * tabbed manila folders, a paperclipped white index card, sage masking tape,
 * and crimson brush-script tease. Never reveals the Recipient's name or question.
 */
export async function renderSweetFileOgImage() {
  const [caveat, geist, khmerFonts] = await Promise.all([
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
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
          background: COLORS.charcoal,
          padding: "42px 68px 0",
        }}
      >
        {/* Top charcoal bar: butter-yellow mark + sayyesly */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 26,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="24" height="24" viewBox="0 0 16 16">
              <path d="M2 2 L14 2 L9 8 L14 14 L2 14 L7 8 Z" fill={COLORS.butter} />
            </svg>
            <span
              style={{
                fontFamily: `Geist, ${KHMER_OG_FONT}`,
                fontSize: 28,
                fontWeight: 400,
                letterSpacing: 1,
                color: COLORS.butter,
              }}
            >
              {SITE_TITLE}
            </span>
          </div>

          <span
            style={{
              fontFamily: `Geist, ${KHMER_OG_FONT}`,
              fontSize: 16,
              letterSpacing: 3.2,
              textTransform: "uppercase",
              color: "rgba(223, 171, 181, 0.78)",
            }}
          >
            SWEET FILE · NO. 01
          </span>
        </div>

        {/* Stacked Folders: Slate-Blue back tab + Butter-Yellow front folder */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          {/* Peeking dusty slate-blue right tab behind the butter folder */}
          <div
            style={{
              position: "absolute",
              right: 26,
              top: 0,
              width: 310,
              height: 76,
              background: COLORS.slateBlue,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: 14,
              fontFamily: `Geist, ${KHMER_OG_FONT}`,
              fontSize: 16,
              letterSpacing: 2.6,
              textTransform: "uppercase",
              color: COLORS.folderInk,
            }}
          >
            OPEN INSIDE
          </div>

          {/* Butter-yellow left tab */}
          <div
            style={{
              width: 360,
              height: 58,
              marginTop: 18,
              background: COLORS.butter,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              display: "flex",
              alignItems: "center",
              paddingLeft: 34,
              fontFamily: `Geist, ${KHMER_OG_FONT}`,
              fontSize: 22,
              color: COLORS.ink,
            }}
          >
            Sweet File
          </div>

          {/* Butter-yellow folder body */}
          <div
            style={{
              flex: 1,
              background: COLORS.butter,
              borderTopRightRadius: 20,
              padding: "38px 54px 40px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
            }}
          >
            {/* Sage masking tape strip top-right */}
            <div
              style={{
                position: "absolute",
                right: 54,
                top: 28,
                width: 196,
                height: 36,
                background: COLORS.sageTape,
                transform: "rotate(-3deg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: `Geist, ${KHMER_OG_FONT}`,
                fontSize: 13,
                letterSpacing: 2.2,
                textTransform: "uppercase",
                color: COLORS.ink,
              }}
            >
              FILED FOR YOU
            </div>

            {/* Paperclipped crisp white cardstock card */}
            <div
              style={{
                marginTop: 18,
                background: COLORS.cardWhite,
                border: "1.5px solid rgba(31, 29, 27, 0.14)",
                borderRadius: 4,
                padding: "38px 52px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                boxShadow: "0 14px 28px rgba(31, 29, 27, 0.16)",
              }}
            >
              {/* Horizontal silver paperclip on the card's left edge */}
              <svg
                width="74"
                height="28"
                viewBox="0 0 68 26"
                style={{ position: "absolute", left: -18, top: 30 }}
              >
                <path
                  d="M 19 8 L 53 8 C 61 8, 61 19, 53 19 L 13 19 C 5 19, 5 6, 13 6 L 47 6 C 53 6, 53 14.5, 47 14.5 L 23 14.5"
                  fill="none"
                  stroke="#8A8B90"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>

              <div
                style={{
                  fontFamily: `Caveat, ${KHMER_OG_FONT}`,
                  fontSize: 78,
                  fontWeight: 700,
                  lineHeight: 1.04,
                  color: COLORS.crimson,
                  textAlign: "center",
                }}
              >
                a little plan, filed for you
              </div>

              <div
                style={{
                  marginTop: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontFamily: `Geist, ${KHMER_OG_FONT}`,
                  fontSize: 18,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  color: COLORS.inkSoft,
                }}
              >
                <span>STOPS</span>
                <span>·</span>
                <span>CALENDAR</span>
                <span>·</span>
                <span>TAP TO OPEN</span>
              </div>
            </div>

            {/* Bottom hairline footer inside the folder */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1.5px solid rgba(31, 29, 27, 0.22)",
                paddingTop: 16,
                fontFamily: `Geist, ${KHMER_OG_FONT}`,
                fontSize: 15,
                letterSpacing: 2.2,
                textTransform: "uppercase",
                color: COLORS.inkSoft,
              }}
            >
              <span>PRIVATE INVITE</span>
              <span>PICK A CIRCLED DATE</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Caveat", data: caveat, style: "normal", weight: 700 },
        { name: "Geist", data: geist, style: "normal", weight: 400 },
        ...khmerFonts,
      ],
    },
  );
}
