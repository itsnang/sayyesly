import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadKhmerOgFonts } from "@/features/invites/themes/shared/og-fonts";

export const alt =
  "sayyesly Cozy Café Photobooth: a free wooden booth that prints thermal receipt, theater ticket and now-playing photostrips in your browser";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CREAM = "#fbf3e2";
const INK = "#2a1a0e";
const BURGUNDY = "#5e1119";
const CHARCOAL = "#1d1c1e";

type StripProps = {
  left: number;
  top: number;
  width: number;
  height: number;
  rotate: number;
  background: string;
  radius?: number;
  padding: number;
  children: ReactNode;
};

function Strip({ left, top, width, height, rotate, background, radius = 6, padding, children }: StripProps) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding,
        gap: 12,
        background,
        borderRadius: radius,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 30px 50px -18px rgba(40, 20, 6, 0.65)",
      }}
    >
      {children}
    </div>
  );
}

function Photo({ width, height, from, to, radius = 0 }: { width: number; height: number; from: string; to: string; radius?: number }) {
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        position: "relative",
        borderRadius: radius,
        background: `linear-gradient(150deg, ${from}, ${to})`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: width * 0.3,
          top: height * 0.26,
          width: width * 0.4,
          height: width * 0.4,
          borderRadius: 999,
          background: "rgba(255, 244, 224, 0.72)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: width * 0.14,
          top: height * 0.7,
          width: width * 0.72,
          height: height * 0.6,
          borderRadius: 999,
          background: "rgba(255, 244, 224, 0.5)",
        }}
      />
    </div>
  );
}

export default async function Image() {
  // Literal paths, so the bundler traces only these files into the image route.
  const [geist, caveat, architects, khmer] = await Promise.all([
    readFile(join(process.cwd(), "assets/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "assets/Caveat-Bold.ttf")),
    readFile(join(process.cwd(), "assets/ArchitectsDaughter-Regular.ttf")),
    loadKhmerOgFonts(),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          fontFamily: "Geist",
          color: INK,
          background: "linear-gradient(155deg, #d9ac78 0%, #c28c55 48%, #a96f3b 100%)",
        }}
      >
        {/* Oak plank seams */}
        <div style={{ position: "absolute", left: 0, top: 210, width: 1200, height: 3, background: "rgba(86, 48, 18, 0.22)" }} />
        <div style={{ position: "absolute", left: 0, top: 420, width: 1200, height: 3, background: "rgba(86, 48, 18, 0.22)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 10, background: "rgba(255, 240, 214, 0.5)" }} />

        {/* Left: editorial copy */}
        <div
          style={{
            position: "absolute",
            left: 72,
            top: 0,
            bottom: 0,
            width: 560,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: 999,
              background: CREAM,
              border: `2px solid ${INK}`,
              fontFamily: "Architects Daughter",
              fontSize: 26,
            }}
          >
            sayyesly · free · zero login
          </div>

          <div style={{ display: "flex", marginTop: 26, fontFamily: "Caveat", fontWeight: 700, fontSize: 132, lineHeight: 0.92, color: CREAM }}>
            Cozy Café
          </div>
          <div style={{ display: "flex", fontFamily: "Caveat", fontWeight: 700, fontSize: 132, lineHeight: 0.98, color: INK }}>
            Photobooth
          </div>

          <div style={{ display: "flex", marginTop: 26, fontSize: 30, lineHeight: 1.35, color: "rgba(42, 26, 14, 0.84)" }}>
            Snap 3 or 4 shots, pick a frame and film look, and watch your strip slide out. 100% on your device.
          </div>
        </div>

        {/* Right: three printed strips */}
        <Strip left={668} top={66} width={196} height={496} rotate={-7} background="#f7f2e7" padding={14}>
          <div style={{ display: "flex", fontSize: 13, letterSpacing: 1, color: INK }}>CAFÉ PHOTOBOOTH</div>
          <Photo width={168} height={110} from="#d9b48c" to="#8a5a3a" />
          <Photo width={168} height={110} from="#c9a27a" to="#6e4630" />
          <Photo width={168} height={110} from="#e0bf96" to="#9a6a46" />
          <div style={{ display: "flex", fontFamily: "Caveat", fontWeight: 700, fontSize: 30, color: INK }}>coffee &amp; us</div>
        </Strip>

        <Strip left={868} top={34} width={196} height={560} rotate={3} background={BURGUNDY} radius={14} padding={14}>
          <div style={{ display: "flex", fontSize: 14, letterSpacing: 3, color: "#ebcf9a" }}>ADMIT TWO</div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              padding: 8,
              borderRadius: 8,
              background: "#f6ebd7",
            }}
          >
            <Photo width={156} height={96} from="#e6a38a" to="#8c3b36" />
            <Photo width={156} height={96} from="#dfb08a" to="#7d4a33" />
            <Photo width={156} height={96} from="#e9b996" to="#a05b3e" />
            <Photo width={156} height={96} from="#d99f84" to="#7f3a30" />
          </div>
          <div style={{ display: "flex", fontSize: 11, letterSpacing: 1, color: "#ebcf9a" }}>SAVE THE BEST MOMENT</div>
        </Strip>

        <Strip left={1030} top={92} width={196} height={470} rotate={10} background={CHARCOAL} radius={22} padding={14}>
          <Photo width={168} height={104} from="#e0b48a" to="#80523a" radius={12} />
          <Photo width={168} height={104} from="#d6a47c" to="#6f4531" radius={12} />
          <Photo width={168} height={104} from="#e4bb94" to="#935f3f" radius={12} />
          <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", gap: 4, marginTop: 4 }}>
            <div style={{ display: "flex", fontSize: 20, color: "#f5f2ec" }}>Coffee With You</div>
            <div style={{ display: "flex", fontSize: 14, color: "#a5a1a8" }}>Sunday Afternoon</div>
          </div>
          <div style={{ display: "flex", width: 168, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.2)" }}>
            <div style={{ display: "flex", width: 64, height: 5, borderRadius: 3, background: "#f5f2ec" }} />
          </div>
        </Strip>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geist, style: "normal", weight: 400 },
        { name: "Caveat", data: caveat, style: "normal", weight: 700 },
        { name: "Architects Daughter", data: architects, style: "normal", weight: 400 },
        ...khmer,
      ],
    },
  );
}
