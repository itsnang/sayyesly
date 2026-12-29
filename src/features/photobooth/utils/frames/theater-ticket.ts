import { MONO_FONT, SANS_FONT, drawAllPhotos, drawFittedText, roundedRectPath, setLetterSpacing, type FrameRenderInput } from "./canvas-kit";

const BURGUNDY = "#5E1119";
const BURGUNDY_DEEP = "#4A0D14";
const CREAM = "#F6EBD7";
const GOLD = "#EBCF9A";
const GOLD_SOFT = "rgba(235, 207, 154, 0.38)";

const PANEL_TOP = 272;
const PANEL_BOTTOM = 1908;
const NOTCH_RADIUS = 12;
const NOTCH_STEP = 46;

export const THEATER_DIVIDER_TEXT = "SAVE THE BEST MOMENT ★ SAVE THE BEST MOMENT";

/** Cuts a row of semicircular notches out of the ticket's left and right edges. */
function cutScallopedEdges(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  for (let y = NOTCH_STEP; y < height - NOTCH_RADIUS; y += NOTCH_STEP) {
    ctx.beginPath();
    ctx.arc(0, y, NOTCH_RADIUS, 0, Math.PI * 2);
    ctx.arc(width, y, NOTCH_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeaderCell(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: string,
  x: number,
  y: number,
  maxWidth: number,
): void {
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = GOLD_SOFT;
  ctx.font = `700 16px ${SANS_FONT}`;
  setLetterSpacing(ctx, 2.6);
  ctx.fillText(label, x, y);

  ctx.fillStyle = CREAM;
  setLetterSpacing(ctx, 0);
  drawFittedText(ctx, value, x, y + 34, maxWidth, 30, 16, (size) => `700 ${size}px ${MONO_FONT}`);
  ctx.restore();
}

/** Crimson Theater Ticket: scalloped burgundy cinema stub around a cream photo window. */
export function renderTheaterTicketFrame(input: FrameRenderInput): void {
  const { ctx, spec, meta } = input;
  const { width, height } = spec;

  // Ticket body
  const body = ctx.createLinearGradient(0, 0, 0, height);
  body.addColorStop(0, "#69141d");
  body.addColorStop(0.5, BURGUNDY);
  body.addColorStop(1, BURGUNDY_DEEP);
  ctx.save();
  roundedRectPath(ctx, 0, 0, width, height, 22);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.restore();
  cutScallopedEdges(ctx, width, height);

  // Fine gold keyline just inside the ticket edge
  ctx.save();
  roundedRectPath(ctx, 24, 24, width - 48, height - 48, 14);
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Header: title + Row / Show / Date / Time grid
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = GOLD;
  ctx.font = `700 21px ${SANS_FONT}`;
  setLetterSpacing(ctx, 6);
  ctx.fillText(`★ ${meta.title || "ADMIT TWO"} ★`, width / 2, 68);
  ctx.restore();

  const colLeft = 64;
  const colRight = 392;
  const cellWidth = 264;
  drawHeaderCell(ctx, "ROW", meta.row, colLeft, 118, cellWidth);
  drawHeaderCell(ctx, "SHOW", meta.show, colRight, 118, cellWidth);
  drawHeaderCell(ctx, "DATE", meta.dateLabel, colLeft, 200, cellWidth);
  drawHeaderCell(ctx, "TIME", meta.time, colRight, 200, cellWidth);

  ctx.save();
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([2, 6]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(360, 96);
  ctx.lineTo(360, 232);
  ctx.moveTo(64, 160);
  ctx.lineTo(656, 160);
  ctx.stroke();
  ctx.restore();

  // Cream inner frame holding the 4 cuts
  ctx.save();
  roundedRectPath(ctx, 36, PANEL_TOP, width - 72, PANEL_BOTTOM - PANEL_TOP, 14);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.restore();

  drawAllPhotos(input);
  ctx.save();
  ctx.strokeStyle = "rgba(94, 17, 25, 0.85)";
  ctx.lineWidth = 3;
  for (const slot of spec.slots) {
    ctx.strokeRect(slot.x, slot.y, slot.width, slot.height);
  }
  ctx.restore();

  // Divider tape + bold editorial studio footer
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = GOLD;
  setLetterSpacing(ctx, 2.2);
  drawFittedText(ctx, THEATER_DIVIDER_TEXT, width / 2, 1946, width - 120, 17, 11, (size) => `700 ${size}px ${MONO_FONT}`);

  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2;
  ctx.setLineDash([3, 7]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(64, 1976);
  ctx.lineTo(width - 64, 1976);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = CREAM;
  setLetterSpacing(ctx, -1);
  drawFittedText(ctx, "ONE NIGHT ONLY", width / 2, 2040, width - 120, 66, 30, (size) => `800 ${size}px ${SANS_FONT}`);

  ctx.fillStyle = GOLD;
  setLetterSpacing(ctx, 4);
  ctx.font = `700 14px ${SANS_FONT}`;
  ctx.fillText("PHOTO STUDIO  ·  sayyesly", width / 2, 2092);
  ctx.restore();
}
