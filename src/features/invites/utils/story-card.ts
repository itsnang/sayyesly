"use client";

import { type EnumValue } from "@/lib/enums";
import type { PublicAnswer, PublicInvite } from "../types";
import { formatInZone, timezoneLabel } from "../themes/shared/format";
import { questionText } from "./question";
import { showsStoryCardWatermark } from "./theme-perks";

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1920;

const CardPattern = { Grid: "grid", Stars: "stars", Frame: "frame", Notebook: "notebook", Snow: "snow" } as const;
type CardPattern = EnumValue<typeof CardPattern>;

export const StoryCardOutcome = { Shared: "shared", Downloaded: "downloaded", Cancelled: "cancelled" } as const;
export type StoryCardOutcome = EnumValue<typeof StoryCardOutcome>;

type CardPalette = {
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSoft: string;
  ink: string;
  inkSoft: string;
  pattern: CardPattern;
};

const PALETTES: Record<string, CardPalette> = {
  "kitten-soft": {
    bgTop: "#fff5f9",
    bgBottom: "#ffe0ee",
    cardBg: "#ffffff",
    cardBorder: "#f0b9d1",
    accent: "#e23a7a",
    accentSoft: "#fde4ef",
    ink: "#4b1d38",
    inkSoft: "#8f5475",
    pattern: CardPattern.Grid,
  },
  "kitten-night": {
    bgTop: "#241432",
    bgBottom: "#170c22",
    cardBg: "#2e1c3e",
    cardBorder: "#56386e",
    accent: "#ff6fa8",
    accentSoft: "rgba(255,111,168,0.16)",
    ink: "#fbe7f1",
    inkSoft: "#cba9c1",
    pattern: CardPattern.Stars,
  },
  envelope: {
    bgTop: "#f9f3e8",
    bgBottom: "#efe3d0",
    cardBg: "#fffdf9",
    cardBorder: "#d7c5ac",
    accent: "#a8383b",
    accentSoft: "#f5e3e1",
    ink: "#261f1b",
    inkSoft: "#6f6258",
    pattern: CardPattern.Frame,
  },
  binder: {
    bgTop: "#f4ede1",
    bgBottom: "#e9decb",
    cardBg: "#fcfaf4",
    cardBorder: "#c8b79e",
    accent: "#2949c7",
    accentSoft: "#e4ebfc",
    ink: "#26211d",
    inkSoft: "#6d645b",
    pattern: CardPattern.Notebook,
  },
  "christmas-cat": {
    bgTop: "#132a20",
    bgBottom: "#0c1b15",
    cardBg: "#fffdf8",
    cardBorder: "#e4d7be",
    accent: "#c83e3b",
    accentSoft: "#fbe7e5",
    ink: "#1c2822",
    inkSoft: "#5d6a63",
    pattern: CardPattern.Snow,
  },
  "love-notes": {
    bgTop: "#59111b",
    bgBottom: "#380910",
    cardBg: "#faf4ec",
    cardBorder: "#e6c7c9",
    accent: "#8a111d",
    accentSoft: "#f7e4e6",
    ink: "#2b1719",
    inkSoft: "#754b50",
    pattern: CardPattern.Frame,
  },
  "valentine-kitten": {
    bgTop: "#fdf2f4",
    bgBottom: "#f8dce3",
    cardBg: "#fffaf8",
    cardBorder: "#ebb6c4",
    accent: "#c92544",
    accentSoft: "#fce2e7",
    ink: "#3b1721",
    inkSoft: "#7b4353",
    pattern: CardPattern.Grid,
  },
  "sweet-file": {
    bgTop: "#e8e4da",
    bgBottom: "#dcc0c7",
    cardBg: "#f7f7f5",
    cardBorder: "#5b4331",
    accent: "#8c1b24",
    accentSoft: "rgba(140, 27, 36, 0.09)",
    ink: "#1f1d1b",
    inkSoft: "#59534c",
    pattern: CardPattern.Frame,
  },
};

const FALLBACK_PALETTE: CardPalette = {
  bgTop: "#fbf6ef",
  bgBottom: "#f2e7d8",
  cardBg: "#fffdf9",
  cardBorder: "#e2d4c2",
  accent: "#de4a80",
  accentSoft: "#f9e3ec",
  ink: "#231b17",
  inkSoft: "#756962",
  pattern: CardPattern.Frame,
};

/** Draws a rounded rectangle path. */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Splits text into lines that fit within `maxWidth`, clamped to `maxLines` with an ellipsis. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (!current) {
      // Single word wider than maxWidth: trim char by char.
      let chunk = word;
      while (chunk.length > 1 && ctx.measureText(`${chunk}…`).width > maxWidth) {
        chunk = chunk.slice(0, -1);
      }
      lines.push(`${chunk}…`);
      if (lines.length === maxLines) return lines;
    } else {
      lines.push(current);
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1] ?? "";
        let trimmed = last;
        while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines[maxLines - 1] = `${trimmed}…`;
        return lines;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/** Paints the theme-appropriate subtle background pattern. */
function drawPattern(ctx: CanvasRenderingContext2D, palette: CardPalette) {
  ctx.save();
  if (palette.pattern === CardPattern.Grid) {
    ctx.strokeStyle = "rgba(180, 60, 110, 0.08)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= CARD_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CARD_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= CARD_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CARD_WIDTH, y);
      ctx.stroke();
    }
  } else if (palette.pattern === CardPattern.Stars || palette.pattern === CardPattern.Snow) {
    const dots = [
      [140, 180, 5], [910, 220, 6], [230, 340, 3], [840, 380, 4], [120, 640, 4],
      [960, 720, 5], [170, 1480, 5], [900, 1560, 6], [310, 1710, 4], [760, 1740, 4],
      [540, 140, 4], [420, 260, 3], [670, 290, 5], [880, 1280, 3], [150, 1180, 4],
    ] as const;
    ctx.fillStyle = palette.pattern === CardPattern.Stars ? "rgba(255, 220, 240, 0.42)" : "rgba(255, 255, 255, 0.35)";
    for (const [x, y, r] of dots) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (palette.pattern === CardPattern.Notebook) {
    ctx.strokeStyle = "rgba(41, 73, 199, 0.1)";
    ctx.lineWidth = 2;
    for (let y = 120; y < CARD_HEIGHT; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CARD_WIDTH, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(210, 80, 80, 0.18)";
    ctx.beginPath();
    ctx.moveTo(116, 0);
    ctx.lineTo(116, CARD_HEIGHT);
    ctx.stroke();
  } else {
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 3;
    roundRect(ctx, 44, 44, CARD_WIDTH - 88, CARD_HEIGHT - 88, 36);
    ctx.stroke();
  }
  ctx.restore();
}

export type StoryCardFooter = { primary: string; secondary: string } | null;

/**
 * Attribution footer for a Story Card: free Kitten Soft Invites keep the
 * "made with sayyesly" badge, while Paid themes omit it for a clean keepsake.
 */
export function storyCardFooter(themeId: string): StoryCardFooter {
  if (!showsStoryCardWatermark(themeId)) return null;
  return { primary: "made with sayyesly", secondary: "sayyesly.com" };
}

/** Safe PNG filename for a Story Card download/share. */
export function storyCardFilename(invite: Pick<PublicInvite, "slug">): string {
  const safe = invite.slug.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "invite";
  return `sayyesly-${safe}-story.png`;
}

/** Renders a crisp 9:16 (1080×1920) vertical PNG keepsake of an answered `Yes` Invite. */
export async function renderStoryCardBlob(invite: PublicInvite, answer: PublicAnswer): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error("Story cards can only be rendered in the browser.");
  }
  await document.fonts?.ready;

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable.");

  const palette = PALETTES[invite.themeId] ?? FALLBACK_PALETTE;
  const isDarkBg = invite.themeId === "kitten-night" || invite.themeId === "christmas-cat" || invite.themeId === "love-notes";
  const headerInk = isDarkBg ? "#fbf6ef" : palette.ink;
  const headerSubInk = isDarkBg ? "rgba(251, 246, 239, 0.72)" : palette.inkSoft;
  const sansFont = '"Instrument Sans", ui-sans-serif, system-ui, -apple-system, sans-serif';
  const displayFont = '"Fraunces", Georgia, ui-serif, serif';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  drawPattern(ctx, palette);

  // Top status pill ("SAID YES ✦") — kept well below Instagram/Telegram Story top chrome
  const badgeText = "SAID YES  ✦";
  ctx.font = `700 28px ${sansFont}`;
  const badgeW = Math.max(260, ctx.measureText(badgeText).width + 76);
  const badgeX = (CARD_WIDTH - badgeW) / 2;
  const badgeY = 210;
  roundRect(ctx, badgeX, badgeY, badgeW, 64, 32);
  ctx.fillStyle = palette.accent;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, CARD_WIDTH / 2, badgeY + 33);

  // Question headline
  const qText = questionText(invite.question).trim() || "It's a plan!";
  ctx.fillStyle = headerInk;
  ctx.font = `600 72px ${displayFont}`;
  const qLines = wrapText(ctx, qText, CARD_WIDTH - 168, 3);
  let cursorY = 355;
  for (const line of qLines) {
    ctx.fillText(line, CARD_WIDTH / 2, cursorY);
    cursorY += 88;
  }

  // Central keepsake card
  const cardX = 84;
  const cardW = CARD_WIDTH - 168;
  const cardY = Math.max(cursorY + 36, 560);
  const cardH = Math.min(1020, CARD_HEIGHT - cardY - 230);

  ctx.save();
  ctx.shadowColor = isDarkBg ? "rgba(0, 0, 0, 0.35)" : "rgba(40, 20, 30, 0.1)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  roundRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = palette.cardBg;
  ctx.fill();
  ctx.restore();

  roundRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  let innerY = cardY + 84;
  const innerW = cardW - 120;

  // Agreed date & time
  if (answer.startsAt) {
    const when = formatInZone(answer.startsAt, invite.timezone);
    ctx.fillStyle = palette.inkSoft;
    ctx.font = `600 26px ${sansFont}`;
    ctx.fillText("WHEN", CARD_WIDTH / 2, innerY);
    innerY += 56;

    ctx.fillStyle = palette.ink;
    ctx.font = `700 54px ${displayFont}`;
    ctx.fillText(`${when.weekday}, ${when.date}`, CARD_WIDTH / 2, innerY);
    innerY += 66;

    ctx.fillStyle = palette.accent;
    ctx.font = `700 46px ${sansFont}`;
    ctx.fillText(when.time, CARD_WIDTH / 2, innerY);
    innerY += 46;

    ctx.fillStyle = palette.inkSoft;
    ctx.font = `500 24px ${sansFont}`;
    ctx.fillText(timezoneLabel(invite.timezone, new Date(answer.startsAt)), CARD_WIDTH / 2, innerY);
    innerY += 56;
  }

  // Subtle dashed divider
  ctx.save();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(cardX + 60, innerY);
  ctx.lineTo(cardX + cardW - 60, innerY);
  ctx.stroke();
  ctx.restore();
  innerY += 64;

  // Plan details (multi-stop or single-place)
  const { plan } = invite;
  if (plan.stops.length > 1) {
    ctx.fillStyle = palette.inkSoft;
    ctx.font = `600 26px ${sansFont}`;
    ctx.fillText((plan.title || "THE PLAN").toUpperCase(), CARD_WIDTH / 2, innerY);
    innerY += 54;

    const shownStops = plan.stops.slice(0, 4);
    ctx.textAlign = "left";
    const leftX = cardX + 72;
    for (const [idx, stop] of shownStops.entries()) {
      const num = String(idx + 1).padStart(2, "0");
      ctx.fillStyle = palette.accent;
      ctx.font = `700 30px ${sansFont}`;
      ctx.fillText(num, leftX, innerY);

      ctx.fillStyle = palette.ink;
      ctx.font = `600 34px ${sansFont}`;
      const stopTitle = stop.time ? `${stop.title} · ${stop.time}` : stop.title;
      const titleLines = wrapText(ctx, stopTitle, innerW - 76, 1);
      ctx.fillText(titleLines[0] ?? stop.title, leftX + 62, innerY);
      innerY += 42;

      if (stop.place) {
        ctx.fillStyle = palette.inkSoft;
        ctx.font = `500 26px ${sansFont}`;
        const placeLines = wrapText(ctx, stop.place, innerW - 76, 1);
        ctx.fillText(placeLines[0] ?? stop.place, leftX + 62, innerY);
        innerY += 42;
      } else {
        innerY += 16;
      }
    }
    if (plan.stops.length > shownStops.length) {
      ctx.fillStyle = palette.inkSoft;
      ctx.font = `500 26px ${sansFont}`;
      ctx.fillText(`+ ${plan.stops.length - shownStops.length} more stop${plan.stops.length - shownStops.length === 1 ? "" : "s"}`, leftX + 62, innerY);
      innerY += 42;
    }
    ctx.textAlign = "center";
  } else {
    const headline = plan.activity?.trim() || plan.place?.trim() || plan.stops[0]?.title || null;
    const placeLine = plan.activity?.trim() ? (plan.place?.trim() || plan.stops[0]?.place?.trim() || null) : null;
    if (headline) {
      ctx.fillStyle = palette.inkSoft;
      ctx.font = `600 26px ${sansFont}`;
      ctx.fillText("THE PLAN", CARD_WIDTH / 2, innerY);
      innerY += 56;

      ctx.fillStyle = palette.ink;
      ctx.font = `700 46px ${displayFont}`;
      const hLines = wrapText(ctx, headline, innerW, 2);
      for (const line of hLines) {
        ctx.fillText(line, CARD_WIDTH / 2, innerY);
        innerY += 58;
      }
    }
    if (placeLine) {
      ctx.fillStyle = palette.inkSoft;
      ctx.font = `500 34px ${sansFont}`;
      const pLines = wrapText(ctx, `📍 ${placeLine}`, innerW, 2);
      for (const line of pLines) {
        ctx.fillText(line, CARD_WIDTH / 2, innerY);
        innerY += 46;
      }
    }
    if (plan.dressCode?.trim()) {
      innerY += 12;
      ctx.fillStyle = palette.inkSoft;
      ctx.font = `500 28px ${sansFont}`;
      const dLines = wrapText(ctx, `Wear: ${plan.dressCode.trim()}`, innerW, 1);
      ctx.fillText(dLines[0] ?? "", CARD_WIDTH / 2, innerY);
      innerY += 44;
    }
  }

  // Recipient note (if space permits inside the card)
  if (answer.note?.trim() && innerY + 90 < cardY + cardH - 36) {
    innerY += 20;
    const noteBoxH = 112;
    const boxY = Math.min(innerY, cardY + cardH - noteBoxH - 36);
    roundRect(ctx, cardX + 56, boxY, cardW - 112, noteBoxH, 24);
    ctx.fillStyle = palette.accentSoft;
    ctx.fill();

    ctx.fillStyle = palette.ink;
    ctx.font = `500 28px ${sansFont}`;
    const nLines = wrapText(ctx, `“${answer.note.trim()}”`, cardW - 172, 2);
    const startTextY = boxY + (nLines.length === 1 ? 58 : 42);
    for (const [idx, line] of nLines.entries()) {
      ctx.fillText(line, CARD_WIDTH / 2, startTextY + idx * 36);
    }
  }

  // Brand footer on free Kitten Soft only; Paid themes keep a clean 9:16 keepsake card
  const footer = storyCardFooter(invite.themeId);
  if (footer) {
    ctx.fillStyle = headerSubInk;
    ctx.font = `600 30px ${sansFont}`;
    ctx.fillText(footer.primary, CARD_WIDTH / 2, CARD_HEIGHT - 140);
    ctx.font = `400 24px ${sansFont}`;
    ctx.fillText(footer.secondary, CARD_WIDTH / 2, CARD_HEIGHT - 98);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not encode Story Card PNG."));
    }, "image/png");
  });
}

/** Generates a 9:16 PNG Story Card and triggers Web Share (when supported) or a PNG download. */
export async function saveStoryCard(invite: PublicInvite, answer: PublicAnswer): Promise<StoryCardOutcome> {
  const blob = await renderStoryCardBlob(invite, answer);
  const filename = storyCardFilename(invite);

  if (typeof navigator !== "undefined" && typeof navigator.share === "function" && typeof navigator.canShare === "function") {
    const file = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "It's a plan · sayyesly",
        });
        return StoryCardOutcome.Shared;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return StoryCardOutcome.Cancelled;
        }
        // Fall through to direct download when native share fails unexpectedly.
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return StoryCardOutcome.Downloaded;
}
