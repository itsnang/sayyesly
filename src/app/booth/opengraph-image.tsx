import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { OG_IMAGE_SIZE } from "@/features/invites/themes/types";

export const alt =
  "sayyesly Café Photobooth: cozy wooden oak photobooth with customizable photo strips, 5 frames, and 4 film looks";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

const WALL_CREAM = "#f3efe0";
const OAK_FRAME = "#b4834e";
const CRIMSON = "#781721";
const INK = "#261a11";
const INK_MUTED = "#5c4630";

const dataUrl = (base64: string) => `data:image/png;base64,${base64}`;

function StarSmileySvg({ width, height }: { width: number; height: number }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 64"
      fill="none"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M32 14c11.5-.3 20.5 8.2 20 19.6-.5 11.4-9.8 19.8-20.8 19.4-11-.4-19.5-9.2-19-20.2.5-10.5 8.6-18.5 19.8-18.8Z" />
      <path
        d="M20.5 9.5l2.2 4.7 5.2.6-3.8 3.6 1 5.1-4.6-2.5-4.6 2.5 1-5.1-3.8-3.6 5.2-.6 2.2-4.7Z"
        fill="#f6f2e4"
      />
      <circle cx="26.5" cy="31" r="2.1" fill={INK} />
      <circle cx="38.5" cy="31" r="2.1" fill={INK} />
      <path d="M24.5 39c2.2 3.8 5.2 5.4 8 5.4s5.8-1.6 8-5.4" />
    </svg>
  );
}

export default async function Image() {
  // Literal paths so Next.js file tracing bundles only these assets into the OG route.
  const [geist, caveat, wordmark, photoCafe, photoBouquet, photoVinyl] = await Promise.all([
    readFile(join(process.cwd(), "assets/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "public/brand/wordmark.png"), "base64").then(dataUrl),
    readFile(join(process.cwd(), "public/themes/love-notes/date-cafe.png"), "base64").then(dataUrl),
    readFile(join(process.cwd(), "public/themes/love-notes/date-bouquet.png"), "base64").then(dataUrl),
    readFile(join(process.cwd(), "public/themes/love-notes/date-vinyl.png"), "base64").then(dataUrl),
  ]);

  // Same wordmark crop ratios as src/app/opengraph-image.tsx (2240 × 880 source).
  const markW = 240;
  const markH = Math.round((markW * 472) / 1474);
  const markImgW = Math.round(markW * 1.52);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: WALL_CREAM,
          fontFamily: "Geist",
          color: INK,
        }}
      >
        {/* Warm plaster café wall lighting */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(62% 78% at 24% 34%, rgba(255,253,246,0.92) 0%, rgba(243,239,224,0) 72%), radial-gradient(48% 64% at 88% 92%, rgba(180,131,78,0.24) 0%, rgba(180,131,78,0) 72%)",
          }}
        />

        {/* Subtle wall receipt taped near upper-right behind the cabinet */}
        <div
          style={{
            position: "absolute",
            left: 614,
            top: 24,
            width: 82,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "8px 6px 10px",
            background: "#f8f4e8",
            border: "1px solid #dfd7c2",
            transform: "rotate(-6deg)",
            boxShadow: "0 8px 16px -8px rgba(38,26,17,0.3)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -7,
              width: 26,
              height: 12,
              background: "rgba(235, 226, 203, 0.9)",
            }}
          />
          <img
            src={photoBouquet}
            alt=""
            width={68}
            height={50}
            style={{ objectFit: "cover", opacity: 0.72 }}
          />
          <div style={{ display: "flex", marginTop: 6, opacity: 0.65 }}>
            <StarSmileySvg width={16} height={16} />
          </div>
        </div>

        {/* Left editorial column */}
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 0,
            bottom: 0,
            width: 500,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {/* sayyesly wordmark */}
          <div
            style={{
              display: "flex",
              position: "relative",
              width: markW,
              height: markH,
              overflow: "hidden",
              marginLeft: -4,
            }}
          >
            <img
              src={wordmark}
              alt=""
              width={markImgW}
              height={Math.round((markImgW * 880) / 2240)}
              style={{
                position: "absolute",
                left: -Math.round(markW * 0.353),
                top: -Math.round(markH * 0.328),
              }}
            />
          </div>

          {/* Eyebrow */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 26,
              fontSize: 15,
              letterSpacing: 3,
              color: CRIMSON,
            }}
          >
            <div style={{ width: 22, height: 2, background: CRIMSON }} />
            <span>FREE · NO ACCOUNT NEEDED</span>
          </div>

          {/* Title */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 14,
              fontSize: 66,
              lineHeight: 1.04,
              letterSpacing: -2.2,
              color: INK,
            }}
          >
            <span>Café Photobooth</span>
          </div>

          {/* Tagline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 18,
              fontSize: 23,
              lineHeight: 1.44,
              color: INK_MUTED,
            }}
          >
            <span>Snap poses or pick from your gallery.</span>
            <span>Pick a frame, choose a film look &amp; print.</span>
          </div>

          {/* Feature spec line */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginTop: 30,
              paddingTop: 18,
              borderTop: "1.5px solid rgba(122, 78, 36, 0.28)",
              fontSize: 14,
              letterSpacing: 2.6,
              color: "#6a553c",
            }}
          >
            <span>5 FRAMES</span>
            <span style={{ color: CRIMSON }}>·</span>
            <span>4 FILM LOOKS</span>
            <span style={{ color: CRIMSON }}>·</span>
            <span>INSTANT PNG</span>
          </div>
        </div>

        {/* Right visual: Cozy Wooden Oak Photobooth Cabinet + Shelf + Printed Strips */}
        <div
          style={{
            position: "absolute",
            left: 584,
            top: 48,
            width: 564,
            height: 550,
            display: "flex",
          }}
        >
          {/* Peeking Crimson Theater Ticket strip on the right */}
          <div
            style={{
              position: "absolute",
              left: 426,
              top: 58,
              width: 122,
              height: 312,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "13px 10px",
              borderRadius: 6,
              background: CRIMSON,
              transform: "rotate(7deg)",
              boxShadow: "0 18px 30px -12px rgba(38,26,17,0.5)",
              border: "1.5px solid #5a1018",
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "flex-end",
                paddingRight: 2,
                fontSize: 10,
                letterSpacing: 1.8,
                color: "#f2d6a2",
              }}
            >
              ADMIT TWO
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                marginTop: 9,
                width: "100%",
                flex: 1,
                padding: 6,
                borderRadius: 3,
                background: "#f6ebd7",
              }}
            >
              <img
                src={photoVinyl}
                alt=""
                width={88}
                height={58}
                style={{ objectFit: "cover", border: "1px solid #781721" }}
              />
              <img
                src={photoCafe}
                alt=""
                width={88}
                height={58}
                style={{ objectFit: "cover", border: "1px solid #781721" }}
              />
              <img
                src={photoBouquet}
                alt=""
                width={88}
                height={58}
                style={{ objectFit: "cover", border: "1px solid #781721" }}
              />
              <div
                style={{
                  marginTop: 2,
                  width: "100%",
                  display: "flex",
                  justifyContent: "flex-end",
                  fontSize: 9,
                  letterSpacing: 1.4,
                  color: CRIMSON,
                }}
              >
                ROW C · 04
              </div>
            </div>
          </div>

          {/* Mitered Oak Wooden Cabinet */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 34,
              width: 432,
              height: 318,
              display: "flex",
              gap: 18,
              padding: "20px 20px 18px",
              border: `12px solid ${OAK_FRAME}`,
              background: "linear-gradient(150deg, #c99d68 0%, #b78650 52%, #a2703c 100%)",
              boxShadow: "0 24px 44px -16px rgba(38,26,17,0.58), 0 0 0 2px #7a4e24",
            }}
          >
            {/* Left cabinet bay: Recessed Portrait Camera Screen + Brass Plaque */}
            <div
              style={{
                width: 178,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: 174,
                  height: 220,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: 8,
                  borderRadius: 9,
                  background: "#1c130c",
                  border: "3px solid #6b421c",
                  boxShadow: "inset 0 2px 8px rgba(0,0,0,0.65)",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: 152,
                    height: 158,
                    display: "flex",
                    overflow: "hidden",
                    borderRadius: 4,
                  }}
                >
                  <img
                    src={photoCafe}
                    alt=""
                    width={152}
                    height={158}
                    style={{ objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      padding: "2px 6px",
                      background: "rgba(38, 26, 17, 0.78)",
                      color: "#f6f2e4",
                      fontSize: 9,
                      letterSpacing: 1.4,
                    }}
                  >
                    3 / 3
                  </div>
                </div>

                {/* Crimson shutter action bar */}
                <div
                  style={{
                    height: 30,
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 4,
                    background: CRIMSON,
                    border: "1px solid #5a1018",
                    color: "#faf6ea",
                    fontSize: 11,
                    letterSpacing: 1.8,
                  }}
                >
                  PRINT STRIP
                </div>
              </div>

              {/* Antique gold café booth plaque */}
              <div
                style={{
                  marginTop: 10,
                  padding: "3px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(180deg, #ebd094 0%, #c69a49 100%)",
                  border: "1.5px solid #6e4a20",
                  borderRadius: 2,
                  color: INK,
                  fontSize: 9,
                  letterSpacing: 2.2,
                }}
              >
                CAFÉ BOOTH
              </div>
            </div>

            {/* Right cabinet bay: Cream Circle Sticker + Carved Oak Dispenser Mouth */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: 4,
                paddingBottom: 2,
              }}
            >
              {/* Matte cream circular sticker */}
              <div
                style={{
                  width: 142,
                  height: 142,
                  borderRadius: 9999,
                  background: "#f6f2e4",
                  transform: "rotate(-2deg)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 14px -4px rgba(38,26,17,0.38)",
                  border: "1px solid rgba(120, 96, 68, 0.22)",
                }}
              >
                <div
                  style={{
                    fontFamily: "Caveat",
                    fontWeight: 700,
                    fontSize: 25,
                    lineHeight: 1.0,
                    color: INK,
                  }}
                >
                  press &amp; smile
                </div>
                <div style={{ display: "flex", marginTop: 4 }}>
                  <StarSmileySvg width={44} height={44} />
                </div>
              </div>

              {/* Carved oak pill dispenser mouth */}
              <div
                style={{
                  width: 170,
                  padding: 5,
                  borderRadius: 9999,
                  border: "2px solid #6d4520",
                  background: "linear-gradient(180deg, #8b5c30 0%, #ba8953 48%, #d0a26c 100%)",
                  display: "flex",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: 16,
                    borderRadius: 9999,
                    background: "#170e07",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Thick Oak Café Shelf Plank resting right beneath the wooden cabinet */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 350,
              width: 476,
              height: 24,
              borderRadius: 2,
              border: "1.5px solid #774c22",
              background: "linear-gradient(180deg, #c69862 0%, #ad7b45 68%, #885a2b 100%)",
              boxShadow: "0 14px 24px -8px rgba(38,26,17,0.48)",
            }}
          />

          {/* Printed 3-Cut Thermal Photo Strip draping out of the carved wooden chute over the shelf */}
          <div
            style={{
              position: "absolute",
              left: 266,
              top: 306,
              width: 136,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "11px 9px 10px",
              gap: 6,
              background: "#faf6ea",
              border: "1px solid #d9ceb7",
              borderRadius: 2,
              boxShadow: "0 20px 34px -10px rgba(38,26,17,0.55)",
            }}
          >
            {/* Dispenser lip cast shadow */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 8,
                background: "linear-gradient(180deg, rgba(23,14,7,0.34) 0%, rgba(23,14,7,0) 100%)",
              }}
            />
            <img
              src={photoCafe}
              alt=""
              width={116}
              height={58}
              style={{ objectFit: "cover", border: "1px solid #3c2b1c" }}
            />
            <img
              src={photoBouquet}
              alt=""
              width={116}
              height={58}
              style={{ objectFit: "cover", border: "1px solid #3c2b1c" }}
            />
            <img
              src={photoVinyl}
              alt=""
              width={116}
              height={58}
              style={{ objectFit: "cover", border: "1px solid #3c2b1c" }}
            />
            <div
              style={{
                fontFamily: "Caveat",
                fontWeight: 700,
                fontSize: 19,
                lineHeight: 1.0,
                color: INK,
                marginTop: 1,
              }}
            >
              coffee &amp; us
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geist, style: "normal", weight: 400 },
        { name: "Caveat", data: caveat, style: "normal", weight: 700 },
      ],
    },
  );
}
