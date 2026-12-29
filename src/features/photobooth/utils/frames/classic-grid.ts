import {
  HAND_FONT,
  SANS_FONT,
  createRng,
  drawAllPhotos,
  drawFittedText,
  drawStudioImprint,
  roundedRectPath,
  setLetterSpacing,
  type FrameRenderInput,
} from "./canvas-kit";

const CARDSTOCK = "#FDFBF7";
const INK = "#2A2724";
const INK_SOFT = "rgba(42, 39, 36, 0.58)";

/** Classic 2×2 Print: matte warm-white studio grid with a handwritten signature footer. */
export function renderClassicGridFrame(input: FrameRenderInput): void {
  const { ctx, spec, meta } = input;
  const { width, height } = spec;

  ctx.save();
  roundedRectPath(ctx, 0, 0, width, height, 6);
  ctx.fillStyle = CARDSTOCK;
  ctx.fill();
  ctx.restore();

  // Faint deterministic cardstock grain
  const rng = createRng(2026);
  ctx.save();
  ctx.fillStyle = "rgba(90, 70, 40, 0.035)";
  for (let i = 0; i < 520; i += 1) {
    ctx.fillRect(rng() * width, rng() * height, 1.6, 1.6);
  }
  ctx.restore();

  drawAllPhotos(input);
  ctx.save();
  ctx.strokeStyle = "rgba(42, 39, 36, 0.14)";
  ctx.lineWidth = 2;
  for (const slot of spec.slots) {
    ctx.strokeRect(slot.x - 1, slot.y - 1, slot.width + 2, slot.height + 2);
  }
  ctx.restore();

  // Handwritten signature caption, a little ink swoosh, then date
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  drawFittedText(ctx, meta.caption, width / 2, 1380, width - 220, 78, 36, (size) => `700 ${size}px ${HAND_FONT}`);

  if (meta.caption) {
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(width / 2 - 120, 1432);
    ctx.bezierCurveTo(width / 2 - 60, 1420, width / 2 + 20, 1442, width / 2 + 120, 1426);
    ctx.stroke();
  }

  ctx.fillStyle = INK_SOFT;
  setLetterSpacing(ctx, 4);
  drawFittedText(ctx, meta.dateLabel, width / 2, 1472, width - 300, 26, 16, (size) => `600 ${size}px ${SANS_FONT}`);
  ctx.restore();

  drawStudioImprint(ctx, width / 2, 1524, "rgba(42, 39, 36, 0.4)", 17);
}
