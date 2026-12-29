import {
  HAND_FONT,
  MONO_FONT,
  SANS_FONT,
  drawCroppedFilteredPhoto,
  setLetterSpacing,
  type FrameRenderInput,
} from "./canvas-kit";
import { formatStripTimestamp } from "../strip-layout";

const INK = "#1f1d1a";
const INK_SOFT = "rgba(31, 29, 26, 0.68)";
const RULE = "rgba(31, 29, 26, 0.28)";

/** Draws subtle serrated thermal-receipt paper edges along top and bottom. */
function drawThermalPaperBase(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const toothW = 20;
  const toothH = 10;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, toothH);
  for (let x = 0; x < width; x += toothW) {
    ctx.lineTo(x + toothW / 2, 0);
    ctx.lineTo(Math.min(width, x + toothW), toothH);
  }
  ctx.lineTo(width, height - toothH);
  for (let x = width; x > 0; x -= toothW) {
    ctx.lineTo(x - toothW / 2, height);
    ctx.lineTo(Math.max(0, x - toothW), height - toothH);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#faf6ee");
  grad.addColorStop(0.5, "#f7f2e7");
  grad.addColorStop(1, "#f4ede0");
  ctx.fillStyle = grad;
  ctx.fill();

  // Faint vertical paper-roll edge shading
  const sideGrad = ctx.createLinearGradient(0, 0, width, 0);
  sideGrad.addColorStop(0, "rgba(75, 58, 38, 0.06)");
  sideGrad.addColorStop(0.05, "rgba(75, 58, 38, 0)");
  sideGrad.addColorStop(0.95, "rgba(75, 58, 38, 0)");
  sideGrad.addColorStop(1, "rgba(75, 58, 38, 0.06)");
  ctx.fillStyle = sideGrad;
  ctx.fill();

  // Subtle deterministic paper grain flecks
  ctx.fillStyle = "rgba(42, 34, 24, 0.045)";
  for (let i = 0; i < 240; i += 1) {
    const px = ((i * 197 + 43) % (width - 24)) + 12;
    const py = ((i * 353 + 71) % (height - 40)) + 20;
    const sz = (i % 3) + 1;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();
}

/** Draws a charming hand-drawn smiley emblem at (cx, cy). */
function drawSmileyMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number): void {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx - radius * 0.34, cy - radius * 0.16, 3.2, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.34, cy - radius * 0.16, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + radius * 0.04, radius * 0.5, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawDashedRule(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number): void {
  ctx.save();
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

/** Draws a crisp decorative receipt barcode centered horizontally. */
function drawReceiptBarcode(ctx: CanvasRenderingContext2D, cx: number, y: number, barHeight: number, serial: string): void {
  const weights = [
    3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 3, 2, 1, 1, 3, 1, 2, 2,
    1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 3, 1,
    2, 1, 1, 3, 2, 1, 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3,
  ] as const;
  const unit = 3.2;
  const totalWidth = weights.reduce((sum, w) => sum + w * unit, 0);
  let cursor = cx - totalWidth / 2;

  ctx.save();
  ctx.fillStyle = INK;
  for (let i = 0; i < weights.length; i += 1) {
    const w = (weights[i] ?? 1) * unit;
    if (i % 2 === 0) ctx.fillRect(cursor, y, w, barHeight);
    cursor += w;
  }

  ctx.font = `400 17px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "rgba(31, 29, 26, 0.72)";
  ctx.fillText(serial, cx, y + barHeight + 8);
  ctx.restore();
}

/** Thermal Café Receipt: serrated cream paper, mono header, hairline-framed photos, barcode footer. */
export function renderThermalReceiptFrame({ ctx, spec, images, filmLookId, meta, now }: FrameRenderInput): void {
  const { width } = spec;

  drawThermalPaperBase(ctx, width, spec.height);
  drawSmileyMark(ctx, width / 2, 66, 26);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  ctx.font = `700 28px ${MONO_FONT}`;
  ctx.fillText(meta.title || "CAFÉ PHOTOBOOTH", width / 2, 126);

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const stamp = meta.dateLabel ? `${meta.dateLabel} · ${hh}:${mm}` : formatStripTimestamp(now);
  ctx.fillStyle = INK_SOFT;
  ctx.font = `400 18px ${MONO_FONT}`;
  ctx.fillText(stamp, width / 2, 162);

  const receiptNum = String((now.getMonth() + 1) * 100 + now.getDate()).padStart(4, "0");
  ctx.font = `400 16px ${MONO_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(`RECEIPT #${receiptNum}`, 56, 198);
  ctx.textAlign = "right";
  ctx.fillText("3 CUTS · THERMAL", width - 56, 198);
  ctx.restore();

  drawDashedRule(ctx, 56, width - 56, 222);

  for (let i = 0; i < spec.slots.length; i += 1) {
    const slot = spec.slots[i];
    const img = images[i];
    if (!slot || !img) continue;

    drawCroppedFilteredPhoto(ctx, img, slot, filmLookId);

    ctx.save();
    ctx.strokeStyle = "rgba(31, 29, 26, 0.78)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(slot.x, slot.y, slot.width, slot.height);

    // Frame number tick in the top-right corner
    ctx.fillStyle = "rgba(247, 242, 231, 0.85)";
    ctx.fillRect(slot.x + slot.width - 42, slot.y + 8, 34, 22);
    ctx.fillStyle = INK;
    ctx.font = `700 14px ${MONO_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1).padStart(2, "0"), slot.x + slot.width - 25, slot.y + 19);
    ctx.restore();
  }

  drawDashedRule(ctx, 56, width - 56, 1546);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (meta.caption) {
    ctx.fillStyle = INK;
    ctx.font = `600 32px ${HAND_FONT}`;
    ctx.fillText(meta.caption, width / 2, 1588, width - 112);
  } else {
    ctx.fillStyle = INK_SOFT;
    ctx.font = `400 18px ${MONO_FONT}`;
    ctx.fillText("THANK YOU FOR SMILING", width / 2, 1588);
  }
  ctx.restore();

  drawReceiptBarcode(ctx, width / 2, 1624, 52, `SY-${now.getFullYear()}-${receiptNum}-03`);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(31, 29, 26, 0.45)";
  ctx.font = `500 15px ${SANS_FONT}`;
  setLetterSpacing(ctx, 1.2);
  ctx.fillText("sayyesly · café booth", width / 2, 1734);
  ctx.restore();
}
