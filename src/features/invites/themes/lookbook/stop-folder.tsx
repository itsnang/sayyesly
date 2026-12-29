"use client";

import Image from "next/image";
import { isOptimizable } from "@/lib/media";
import { safeHttpUrl } from "@/lib/validation";
import type { Plan, Stop } from "../../types";
import { GRAIN } from "../shared/paper";
import { HorizontalPaperclip, MascotOtterSticker } from "./ornaments";
import { COLORS, FONT } from "./palette";

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Section 2 — Faithful recreation of References #3 & #4:
 * Dusty slate-blue (#7292A8) right-tabbed manila folder resting on a warm cream
 * desk (#EAE2B7), holding overlapping white-bordered Polaroids + hand-drawn ink
 * otter mascot sticker, clipped on the left by a horizontal silver paperclip to
 * a layered stack of crisp white (#F7F7F5) typewriter index cards.
 */
export function StopFolder({
  stop,
  index,
  total,
  showMascot,
  dayPlan,
}: {
  stop: Stop;
  index: number;
  total: number;
  showMascot: boolean;
  /** Passed on the final Stop so dress code and whole-day notes appear cleanly on cardstock. */
  dayPlan?: Pick<Plan, "dressCode" | "notes"> | null;
}) {
  const num = two(index + 1);
  const totalLabel = two(total);
  const photos = stop.photos.slice(0, 2);
  const safeMap = safeHttpUrl(stop.mapUrl);
  const hasFooterMeta = Boolean(stop.place || safeMap || dayPlan?.dressCode || dayPlan?.notes);

  return (
    <article
      aria-label={`Stop ${index + 1}: ${stop.title}`}
      style={{
        width: "min(430px, 100%)",
        position: "relative",
      }}
    >
      {/* Dusty slate-blue folder header with right-aligned rounded tab (Refs #3 & #4) */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-end" }}>
        {/* Left folder body shoulder */}
        <div
          style={{
            flex: 1,
            height: 16,
            backgroundColor: COLORS.slateBlue,
            backgroundImage: GRAIN,
            borderTopLeftRadius: 12,
          }}
        />
        {/* Smooth concave curve rising into the right tab */}
        <svg
          width="20"
          height="32"
          viewBox="0 0 20 32"
          aria-hidden="true"
          style={{ display: "block", marginRight: -1, flexShrink: 0 }}
        >
          <path d="M 20 0 L 20 32 L 0 32 L 0 16 C 10 16, 15 8, 20 0 Z" fill={COLORS.slateBlue} />
        </svg>
        {/* Right-aligned rounded tab */}
        <div
          style={{
            backgroundColor: COLORS.slateBlue,
            backgroundImage: GRAIN,
            borderTopLeftRadius: 14,
            borderTopRightRadius: 14,
            padding: "8px 18px 4px",
            minWidth: "34%",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontFamily: FONT.typewriter,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: COLORS.folderInk,
              opacity: 0.9,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {num} / {totalLabel}
          </span>
        </div>
      </div>

      {/* Dusty slate-blue folder body */}
      <div
        style={{
          backgroundColor: COLORS.slateBlue,
          backgroundImage: GRAIN,
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: 8,
          padding: "14px 16px 0",
          boxShadow: "0 12px 26px rgba(31, 29, 27, 0.14)",
          position: "relative",
        }}
      >
        {/* Top editorial typewriter row inside the slate-blue folder */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            padding: "0 6px",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: FONT.typewriter,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: COLORS.folderInk,
                overflowWrap: "anywhere",
              }}
            >
              {stop.title}
            </div>
            {stop.time && (
              <div
                style={{
                  fontFamily: FONT.typewriter,
                  fontSize: 11.5,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: COLORS.folderInkSoft,
                  marginTop: 2,
                }}
              >
                {stop.time}
              </div>
            )}
          </div>

          <div
            style={{
              fontFamily: FONT.typewriter,
              fontSize: 11,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: COLORS.folderInkSoft,
              textAlign: "right",
              flexShrink: 0,
            }}
          >
            STOP {num}
          </div>
        </div>

        {/* Overlapping white-bordered Polaroids + optional hand-drawn otter sticker tucked behind card stack */}
        <div
          style={{
            position: "relative",
            marginTop: photos.length > 0 ? 16 : 10,
            marginBottom: photos.length > 0 ? -18 : 10,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            minHeight: photos.length > 0 ? 168 : 0,
            zIndex: 1,
          }}
        >
          {photos.length === 1 && photos[0] && (
            <div
              style={{
                position: "relative",
                width: "66%",
                maxWidth: 244,
                backgroundColor: COLORS.cardWhite,
                padding: "8px 8px 22px",
                boxShadow: "0 8px 20px rgba(31, 29, 27, 0.22)",
                transform: index % 2 === 0 ? "rotate(-1.2deg)" : "rotate(1.4deg)",
              }}
            >
              <div style={{ position: "relative", width: "100%", aspectRatio: "4 / 3", overflow: "hidden", backgroundColor: "#E4DFD4" }}>
                <Image
                  src={photos[0].url}
                  alt={photos[0].alt}
                  fill
                  sizes="244px"
                  unoptimized={!isOptimizable(photos[0].url)}
                  draggable={false}
                  style={{ objectFit: "cover", display: "block" }}
                />
              </div>
              {photos[0].caption && (
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: FONT.script,
                    fontSize: 17,
                    color: COLORS.inkSoft,
                    textAlign: "center",
                    lineHeight: 1.1,
                  }}
                >
                  {photos[0].caption}
                </div>
              )}
              {showMascot && (
                <div
                  style={{
                    position: "absolute",
                    right: -24,
                    top: -16,
                    backgroundColor: COLORS.cardWhite,
                    padding: "4px 5px",
                    boxShadow: "0 5px 14px rgba(31, 29, 27, 0.18)",
                    transform: "rotate(7deg)",
                  }}
                >
                  <MascotOtterSticker size={54} />
                </div>
              )}
            </div>
          )}

          {photos.length >= 2 && photos[0] && photos[1] && (
            <div
              style={{
                position: "relative",
                width: "100%",
                maxWidth: 320,
                height: 176,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "6%",
                  top: 6,
                  width: 158,
                  backgroundColor: COLORS.cardWhite,
                  padding: "7px 7px 18px",
                  boxShadow: "0 8px 18px rgba(31, 29, 27, 0.22)",
                  transform: "rotate(-3.2deg)",
                  zIndex: 2,
                }}
              >
                <div style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", overflow: "hidden", backgroundColor: "#E4DFD4" }}>
                  <Image
                    src={photos[0].url}
                    alt={photos[0].alt}
                    fill
                    sizes="158px"
                    unoptimized={!isOptimizable(photos[0].url)}
                    draggable={false}
                    style={{ objectFit: "cover", display: "block" }}
                  />
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  right: "6%",
                  top: 0,
                  width: 156,
                  backgroundColor: COLORS.cardWhite,
                  padding: "7px 7px 18px",
                  boxShadow: "0 8px 18px rgba(31, 29, 27, 0.22)",
                  transform: "rotate(2.8deg)",
                  zIndex: 3,
                }}
              >
                <div style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", overflow: "hidden", backgroundColor: "#E4DFD4" }}>
                  <Image
                    src={photos[1].url}
                    alt={photos[1].alt}
                    fill
                    sizes="156px"
                    unoptimized={!isOptimizable(photos[1].url)}
                    draggable={false}
                    style={{ objectFit: "cover", display: "block" }}
                  />
                </div>
                {showMascot && (
                  <div
                    style={{
                      position: "absolute",
                      right: -14,
                      top: -16,
                      backgroundColor: COLORS.cardWhite,
                      padding: 3,
                      boxShadow: "0 4px 10px rgba(31, 29, 27, 0.16)",
                      transform: "rotate(6deg)",
                    }}
                  >
                    <MascotOtterSticker size={48} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Stacked white typewriter index cards (#F7F7F5) emerging over the folder front */}
        <div
          style={{
            position: "relative",
            zIndex: 4,
            marginLeft: -8,
            marginRight: -8,
            paddingBottom: 8,
          }}
        >
          {/* Back sheet 2 (peeking right & top edge) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -7,
              left: 8,
              right: 2,
              bottom: 6,
              backgroundColor: COLORS.cardSheetBack,
              border: `1px solid ${COLORS.cardEdge}`,
              borderRadius: 1,
            }}
          />
          {/* Back sheet 1 (peeking slightly higher) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -3,
              left: 4,
              right: 5,
              bottom: 3,
              backgroundColor: "#F2F1EC",
              border: `1px solid ${COLORS.cardEdge}`,
              borderRadius: 1,
            }}
          />

          {/* Top crisp white cardstock card */}
          <div
            style={{
              position: "relative",
              backgroundColor: COLORS.cardWhite,
              border: `1px solid ${COLORS.cardEdge}`,
              borderRadius: 1,
              padding: "38px 20px 22px 24px",
              boxShadow: "0 8px 20px rgba(31, 29, 27, 0.12)",
              color: COLORS.ink,
            }}
          >
            {/* Horizontal silver wire paperclip on the left edge (exact Refs #3 & #4) */}
            <HorizontalPaperclip
              style={{
                position: "absolute",
                left: -14,
                top: 12,
                zIndex: 6,
              }}
            />

            {/* Mascot sticker on cardstock when the Stop has no photos */}
            {showMascot && photos.length === 0 && (
              <MascotOtterSticker
                size={54}
                style={{
                  position: "absolute",
                  right: 12,
                  top: 10,
                }}
              />
            )}

            {/* Main typewriter copy */}
            <p
              style={{
                margin: 0,
                fontFamily: FONT.typewriter,
                fontSize: 13.5,
                lineHeight: 1.68,
                color: COLORS.ink,
                whiteSpace: "pre-line",
                overflowWrap: "anywhere",
                paddingRight: showMascot && photos.length === 0 ? 52 : 0,
              }}
            >
              <strong style={{ fontWeight: 700 }}>{stop.title}</strong>
              {stop.description ? ` — ${stop.description}` : ""}
            </p>

            {stop.line && (
              <p
                style={{
                  margin: "10px 0 0",
                  fontFamily: FONT.script,
                  fontWeight: 600,
                  fontSize: 22,
                  lineHeight: 1.15,
                  color: COLORS.crimson,
                }}
              >
                {stop.line}
              </p>
            )}

            {/* Structured stationery metadata footer (Place / Map / Wear / Notes) */}
            {hasFooterMeta && (
              <div
                style={{
                  marginTop: 18,
                  paddingTop: 14,
                  borderTop: `1px solid ${COLORS.hairline}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 7,
                  fontFamily: FONT.typewriter,
                  fontSize: 12.5,
                  lineHeight: 1.5,
                }}
              >
                {(stop.place || safeMap) && (
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                    <div>
                      <span style={{ color: COLORS.inkSoft }}>Place : </span>
                      <strong style={{ fontWeight: 700, color: COLORS.ink }}>
                        {stop.place || "Directions"}
                      </strong>
                    </div>
                    {safeMap && (
                      <a
                        href={safeMap}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sf-focus"
                        style={{
                          color: COLORS.crimson,
                          fontWeight: 700,
                          textDecoration: "underline",
                          textUnderlineOffset: 3,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Map ↗
                      </a>
                    )}
                  </div>
                )}

                {dayPlan?.dressCode && (
                  <div>
                    <span style={{ color: COLORS.inkSoft }}>Wear : </span>
                    <strong style={{ fontWeight: 700, color: COLORS.ink }}>{dayPlan.dressCode}</strong>
                  </div>
                )}

                {dayPlan?.notes && (
                  <div>
                    <span style={{ color: COLORS.inkSoft }}>Note : </span>
                    <span style={{ color: COLORS.ink, whiteSpace: "pre-line" }}>{dayPlan.notes}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
