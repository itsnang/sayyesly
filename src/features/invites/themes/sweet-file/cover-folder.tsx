"use client";

import Image from "next/image";
import { isOptimizable } from "@/lib/media";
import type { PublicInvite } from "../../types";
import { GRAIN } from "../shared/paper";
import { SageMaskingTape, VerticalPaperclip } from "./ornaments";
import { COLORS, FONT } from "./palette";

const FALLBACK_POLAROIDS = [
  { url: "/themes/sweet-file/cover-cake.png", alt: "Hand-drawn buttercream cake" },
  { url: "/themes/sweet-file/madeleines-tray.png", alt: "Hand-drawn golden madeleines" },
  { url: "/themes/sweet-file/pastry-box.png", alt: "Hand-drawn pastries and iced matcha" },
  { url: "/themes/sweet-file/wax-stamp-letter.png", alt: "Hand-drawn wax-sealed letters" },
] as const;

const two = (n: number) => String(n).padStart(2, "0");

function resolveCoverPhotos(invite: PublicInvite) {
  const custom: { url: string; alt: string }[] = [];
  if (invite.imageUrl) {
    custom.push({ url: invite.imageUrl, alt: invite.plan.title || "Cover photo" });
  }
  for (const photo of invite.plan.photos) {
    if (!custom.some((p) => p.url === photo.url)) {
      custom.push({ url: photo.url, alt: photo.alt });
    }
  }
  for (const stop of invite.plan.stops) {
    for (const photo of stop.photos) {
      if (!custom.some((p) => p.url === photo.url)) {
        custom.push({ url: photo.url, alt: photo.alt });
      }
    }
  }

  const combined = [...custom];
  for (const fallback of FALLBACK_POLAROIDS) {
    if (combined.length >= 4) break;
    if (!combined.some((p) => p.url === fallback.url)) {
      combined.push({ url: fallback.url, alt: fallback.alt });
    }
  }
  return combined.slice(0, 4);
}

function PolaroidFrame({
  src,
  alt,
  size,
  rotate,
  eager = false,
}: {
  src: string;
  alt: string;
  size: number;
  rotate: number;
  eager?: boolean;
}) {
  return (
    <div
      style={{
        width: size,
        backgroundColor: COLORS.cardWhite,
        padding: "7px 7px 18px",
        boxShadow: "0 10px 24px rgba(31, 29, 27, 0.2)",
        transform: `rotate(${rotate}deg)`,
        borderRadius: 1,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          overflow: "hidden",
          backgroundColor: "#E5DFD3",
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={eager}
          sizes={`${size}px`}
          unoptimized={!isOptimizable(src)}
          draggable={false}
          style={{ objectFit: "cover", display: "block" }}
        />
      </div>
    </div>
  );
}

/**
 * Section 1 — Faithful recreation of Reference #1:
 * Matte charcoal (#202022) upper backdrop with a rising butter-yellow (#E7D98B)
 * left-tabbed manila folder, overlapping white-bordered Polaroids clipped by a
 * vertical silver paperclip, sage-olive (#9AA86E) masking tape, and an
 * editorial hairline rule leading into the Creator's brush-script question.
 */
export function CoverFolder({
  invite,
  stopCount,
}: {
  invite: PublicInvite;
  stopCount: number;
}) {
  const photos = resolveCoverPhotos(invite);
  const heroPhoto = photos[0] ?? FALLBACK_POLAROIDS[0];
  const leftPhoto = photos[1] ?? FALLBACK_POLAROIDS[1];
  const rightPhoto = photos[2] ?? FALLBACK_POLAROIDS[2];
  const lowerPhoto = photos[3] ?? FALLBACK_POLAROIDS[3];

  const folderTabLabel = invite.plan.title?.trim() || "Sweet File";
  const recipient = invite.recipientName.trim();
  const tapeText = stopCount > 1 ? `01 — ${two(stopCount)} stops` : recipient ? `for ${recipient}` : null;

  return (
    <section
      aria-label="Cover folder"
      style={{
        width: "100%",
        backgroundColor: COLORS.charcoal,
        backgroundImage: GRAIN,
        paddingTop: "max(28px, env(safe-area-inset-top))",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Matte charcoal header band */}
      <div
        style={{
          width: "min(480px, 100%)",
          padding: "12px 24px 36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path d="M2 2 L14 2 L9 8 L14 14 L2 14 L7 8 Z" fill={COLORS.butter} />
          </svg>
          <span
            style={{
              fontFamily: FONT.label,
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: "-0.02em",
              color: COLORS.butter,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {recipient ? `for ${recipient}` : folderTabLabel.toLowerCase()}
          </span>
        </div>

        {stopCount > 0 && (
          <span
            style={{
              fontFamily: FONT.typewriter,
              fontSize: 11,
              letterSpacing: "0.1em",
              color: "rgba(231, 217, 139, 0.72)",
              fontVariantNumeric: "tabular-nums",
              flexShrink: 0,
            }}
          >
            {stopCount === 1 ? "01 STOP" : `01–${two(stopCount)}`}
          </span>
        )}
      </div>

      {/* Rising Butter-Yellow Manila Folder */}
      <div
        style={{
          width: "min(480px, 100%)",
          position: "relative",
        }}
      >
        {/* Left-aligned rounded manila folder tab */}
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <div
            style={{
              position: "relative",
              backgroundColor: COLORS.butter,
              backgroundImage: GRAIN,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              padding: "13px 26px 8px 24px",
              minWidth: "42%",
              maxWidth: "74%",
              zIndex: 2,
            }}
          >
            <span
              style={{
                display: "block",
                fontFamily: FONT.label,
                fontWeight: 500,
                fontSize: 17,
                letterSpacing: "-0.01em",
                color: COLORS.ink,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {folderTabLabel}
            </span>
          </div>
          {/* Smooth curved shoulder transition from tab down to folder body */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ display: "block", marginLeft: -1, flexShrink: 0 }}
          >
            <path d="M 0 0 L 0 24 L 24 24 C 12 24, 4 14, 0 0 Z" fill={COLORS.butter} />
          </svg>
        </div>

        {/* Folder body */}
        <div
          style={{
            backgroundColor: COLORS.butter,
            backgroundImage: GRAIN,
            borderTopRightRadius: 14,
            padding: "14px 22px 34px",
            boxShadow: "0 -4px 18px rgba(0, 0, 0, 0.22)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Clipped Polaroid collage matching Reference #1 */}
          <div
            style={{
              position: "relative",
              height: 296,
              marginTop: 6,
              marginBottom: 22,
            }}
          >
            {/* Lower tucked Polaroid */}
            <div
              style={{
                position: "absolute",
                left: "30%",
                top: 118,
                zIndex: 1,
              }}
            >
              <PolaroidFrame src={lowerPhoto.url} alt={lowerPhoto.alt} size={146} rotate={2.6} />
            </div>

            {/* Left peeking Polaroid */}
            <div
              style={{
                position: "absolute",
                left: "10%",
                top: 18,
                zIndex: 2,
              }}
            >
              <PolaroidFrame src={leftPhoto.url} alt={leftPhoto.alt} size={126} rotate={-3.5} />
            </div>

            {/* Right peeking Polaroid */}
            <div
              style={{
                position: "absolute",
                right: "-4%",
                top: 14,
                zIndex: 2,
              }}
            >
              <PolaroidFrame src={rightPhoto.url} alt={rightPhoto.alt} size={136} rotate={2.2} />
            </div>

            {/* Center hero Polaroid with vertical silver wire paperclip */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 12,
                transform: "translateX(-46%)",
                zIndex: 4,
              }}
            >
              <VerticalPaperclip
                style={{
                  position: "absolute",
                  top: -19,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 6,
                }}
              />
              <PolaroidFrame src={heroPhoto.url} alt={heroPhoto.alt} size={172} rotate={-0.6} eager />
            </div>

            {/* Textured sage-olive masking tape across lower Polaroid edge */}
            <SageMaskingTape
              text={tapeText}
              rotate={-3.5}
              style={{
                position: "absolute",
                right: "6%",
                bottom: 24,
                zIndex: 5,
              }}
            />
          </div>

          {/* Editorial intersecting hairline rule + brush-script question (Reference #1 bottom) */}
          <div style={{ marginTop: 8 }}>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 0,
              }}
            >
              <div
                style={{
                  paddingRight: 14,
                  paddingBottom: 10,
                  borderRight: `1px solid ${COLORS.hairline}`,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontFamily: FONT.label,
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: COLORS.ink,
                  }}
                >
                  {recipient ? "For" : "File"}
                </span>
                <span
                  style={{
                    display: "block",
                    fontFamily: FONT.typewriter,
                    fontSize: 11.5,
                    color: COLORS.inkSoft,
                    marginTop: 2,
                    maxWidth: 88,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {recipient || "01"}
                </span>
              </div>

              <div
                style={{
                  paddingLeft: 14,
                  paddingBottom: 8,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <h1
                  style={{
                    margin: 0,
                    fontFamily: FONT.script,
                    fontWeight: 700,
                    fontSize: "clamp(32px, 8.8vw, 42px)",
                    lineHeight: 1.02,
                    color: COLORS.ink,
                    textWrap: "balance",
                    overflowWrap: "anywhere",
                  }}
                >
                  {invite.question.map((seg, i) =>
                    seg.emphasis ? (
                      <span
                        key={i}
                        style={{
                          color: COLORS.crimson,
                          fontSize: "1.08em",
                          textDecoration: "underline",
                          textDecorationColor: "rgba(140, 27, 36, 0.35)",
                          textUnderlineOffset: 5,
                        }}
                      >
                        {seg.text}
                      </span>
                    ) : (
                      <span key={i}>{seg.text}</span>
                    ),
                  )}
                </h1>
              </div>
            </div>

            {/* Horizontal hairline divider */}
            <div style={{ width: "100%", height: 1, backgroundColor: COLORS.hairline }} />

            {/* Creator's optional note + minimal folder index cue */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 14,
                paddingTop: 12,
              }}
            >
              {invite.message ? (
                <p
                  style={{
                    margin: 0,
                    flex: 1,
                    fontFamily: FONT.typewriter,
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    color: COLORS.ink,
                    whiteSpace: "pre-line",
                    overflowWrap: "anywhere",
                  }}
                >
                  {invite.message}
                </p>
              ) : (
                <span
                  style={{
                    fontFamily: FONT.typewriter,
                    fontSize: 11,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: COLORS.inkSoft,
                  }}
                >
                  {stopCount > 0 ? `${two(stopCount)} ${stopCount === 1 ? "stop" : "stops"} inside` : "calendar inside"}
                </span>
              )}

              <a
                href={stopCount > 0 ? "#sweet-file-stops" : "#sweet-file-calendar"}
                className="sf-focus"
                style={{
                  flexShrink: 0,
                  fontFamily: FONT.typewriter,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: COLORS.ink,
                  textDecoration: "none",
                  padding: "2px 0",
                }}
              >
                open ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
