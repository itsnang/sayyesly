import {
  MONO_FONT,
  SANS_FONT,
  drawAllPhotos,
  drawFittedText,
  drawInkHeart,
  drawStudioImprint,
  roundedRectPath,
  type FrameRenderInput,
} from "./canvas-kit";

const CHARCOAL = "#1D1C1E";
const WHITE = "#F5F2EC";
const MUTED = "#A5A1A8";
const TRACK = "rgba(255, 255, 255, 0.18)";
const PHOTO_RADIUS = 22;
const MARGIN = 56;

function trianglePath(ctx: CanvasRenderingContext2D, tipX: number, cy: number, size: number, direction: 1 | -1): void {
  ctx.moveTo(tipX, cy);
  ctx.lineTo(tipX - direction * size, cy - size * 0.78);
  ctx.lineTo(tipX - direction * size, cy + size * 0.78);
  ctx.closePath();
}

function drawSkip(ctx: CanvasRenderingContext2D, cx: number, cy: number, direction: 1 | -1): void {
  const size = 22;
  ctx.save();
  ctx.fillStyle = WHITE;
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  trianglePath(ctx, cx + direction * 14, cy, size, direction);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + direction * 17, cy - size * 0.78);
  ctx.lineTo(cx + direction * 17, cy + size * 0.78);
  ctx.stroke();
  ctx.restore();
}

function drawPauseButton(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = CHARCOAL;
  roundedRectPath(ctx, cx - 17, cy - 21, 11, 42, 3);
  ctx.fill();
  roundedRectPath(ctx, cx + 6, cy - 21, 11, 42, 3);
  ctx.fill();
  ctx.restore();
}

function drawProgress(ctx: CanvasRenderingContext2D, y: number, width: number): void {
  const left = MARGIN;
  const right = width - MARGIN;
  const progress = 0.38;
  const knobX = left + (right - left) * progress;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.strokeStyle = TRACK;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();

  ctx.strokeStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(knobX, y);
  ctx.stroke();

  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.arc(knobX, y, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${MONO_FONT}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText("1:12", left, y + 18);
  ctx.textAlign = "right";
  ctx.fillText("-2:48", right, y + 18);
  ctx.restore();
}

/** Now Playing: matte charcoal music-player strip with rounded photos and playback controls. */
export function renderNowPlayingFrame(input: FrameRenderInput): void {
  const { ctx, spec, meta } = input;
  const { width, height } = spec;

  // Matte card with softly rounded outer corners
  const card = ctx.createLinearGradient(0, 0, 0, height);
  card.addColorStop(0, "#232224");
  card.addColorStop(1, "#19181A");
  ctx.save();
  roundedRectPath(ctx, 0, 0, width, height, 40);
  ctx.fillStyle = CHARCOAL;
  ctx.fill();
  ctx.fillStyle = card;
  ctx.fill();
  ctx.restore();

  drawAllPhotos(input, PHOTO_RADIUS);
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.lineWidth = 1.5;
  for (const slot of spec.slots) {
    roundedRectPath(ctx, slot.x + 0.75, slot.y + 0.75, slot.width - 1.5, slot.height - 1.5, PHOTO_RADIUS);
    ctx.stroke();
  }
  ctx.restore();

  // Song title, artist and a like heart
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = WHITE;
  const textWidth = width - MARGIN * 2 - 70;
  drawFittedText(ctx, meta.song || "Untitled", MARGIN, 1420, textWidth, 48, 26, (size) => `700 ${size}px ${SANS_FONT}`);
  ctx.fillStyle = MUTED;
  drawFittedText(ctx, meta.artist, MARGIN, 1468, textWidth, 30, 18, (size) => `500 ${size}px ${SANS_FONT}`);
  ctx.restore();
  drawInkHeart(ctx, width - MARGIN - 22, 1432, 38, "#F07C8E", "#F07C8E");

  drawProgress(ctx, 1544, width);

  // Playback controls
  const controlsY = 1658;
  drawSkip(ctx, width / 2 - 140, controlsY, -1);
  drawPauseButton(ctx, width / 2, controlsY);
  drawSkip(ctx, width / 2 + 140, controlsY, 1);

  drawStudioImprint(ctx, width / 2, 1744, "rgba(245, 242, 236, 0.42)", 15);
}
