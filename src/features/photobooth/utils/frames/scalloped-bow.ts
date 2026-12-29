import {
  HAND_FONT,
  createRng,
  drawAllPhotos,
  drawFittedText,
  drawInkHeart,
  drawStudioImprint,
  roundedRectPath,
  type FrameRenderInput,
} from "./canvas-kit";

const PAPER = "#FAF5EC";
const INK = "#2B2A2D";
const INK_SOFT = "rgba(43, 42, 45, 0.62)";
const BLUSH = "rgba(224, 148, 156, 0.32)";

type Point = { readonly x: number; readonly y: number };

/**
 * Samples a closed rectangle whose four edges are chains of outward semicircle
 * "scallops", returned as a polyline for a hand-inked stroke.
 */
export function buildScallopPoints(x: number, y: number, w: number, h: number, radius: number): Point[] {
  const points: Point[] = [];
  const stepsPerScallop = 14;
  const nx = Math.max(1, Math.round(w / (radius * 2)));
  const ny = Math.max(1, Math.round(h / (radius * 2)));
  const dx = w / nx;
  const dy = h / ny;

  const edge = (count: number, d: number, centerAt: (i: number) => Point, from: number): void => {
    const r = d / 2;
    for (let i = 0; i < count; i += 1) {
      const c = centerAt(i);
      for (let s = 0; s <= stepsPerScallop; s += 1) {
        const a = from + (Math.PI * s) / stepsPerScallop;
        points.push({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r });
      }
    }
  };

  edge(nx, dx, (i) => ({ x: x + dx * (i + 0.5), y }), Math.PI); // top, bumps up
  edge(ny, dy, (i) => ({ x: x + w, y: y + dy * (i + 0.5) }), -Math.PI / 2); // right, bumps out
  edge(nx, dx, (i) => ({ x: x + w - dx * (i + 0.5), y: y + h }), 0); // bottom, bumps down
  edge(ny, dy, (i) => ({ x, y: y + h - dy * (i + 0.5) }), Math.PI / 2); // left, bumps out
  return points;
}

/** Strokes a polyline with low-frequency wobble so it reads as hand-drawn ink. */
function strokeWobblyLine(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  seed: number,
  amplitude: number,
  lineWidth: number,
): void {
  const rng = createRng(seed);
  const phaseA = rng() * Math.PI * 2;
  const phaseB = rng() * Math.PI * 2;
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  points.forEach((p, i) => {
    const wx = Math.sin(i * 0.11 + phaseA) * amplitude + Math.sin(i * 0.037 + phaseB) * amplitude * 0.6;
    const wy = Math.cos(i * 0.09 + phaseB) * amplitude + Math.sin(i * 0.05 + phaseA) * amplitude * 0.6;
    if (i === 0) ctx.moveTo(p.x + wx, p.y + wy);
    else ctx.lineTo(p.x + wx, p.y + wy);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/** Draws a tiny hand-inked ribbon bow centered at (cx, cy). */
function drawInkBow(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = BLUSH;

  for (const dir of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.bezierCurveTo(cx + dir * size * 0.55, cy - size * 0.95, cx + dir * size * 1.25, cy - size * 0.55, cx + dir * size * 1.1, cy + size * 0.02);
    ctx.bezierCurveTo(cx + dir * size * 1.0, cy + size * 0.55, cx + dir * size * 0.5, cy + size * 0.5, cx, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ribbon tail
    ctx.beginPath();
    ctx.moveTo(cx + dir * size * 0.08, cy + size * 0.1);
    ctx.quadraticCurveTo(cx + dir * size * 0.28, cy + size * 0.65, cx + dir * size * 0.52, cy + size * 0.95);
    ctx.stroke();
  }

  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Scalloped Bow: cream stationery print with a hand-inked scalloped border and tiny bows. */
export function renderScallopedBowFrame(input: FrameRenderInput): void {
  const { ctx, spec, meta } = input;
  const { width, height } = spec;

  ctx.save();
  roundedRectPath(ctx, 0, 0, width, height, 18);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.restore();

  // Double-stroked, slightly wobbly scalloped border
  const border = buildScallopPoints(30, 30, width - 60, height - 60, 15);
  strokeWobblyLine(ctx, border, 7, 1.3, 3.2);
  strokeWobblyLine(ctx, border, 19, 1.1, 1.6);

  drawInkBow(ctx, width / 2, 92, 34);

  drawAllPhotos(input, 4);
  const rng = createRng(31);
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";
  for (const slot of spec.slots) {
    const j = () => (rng() - 0.5) * 2.2;
    ctx.beginPath();
    ctx.moveTo(slot.x - 4 + j(), slot.y - 4 + j());
    ctx.lineTo(slot.x + slot.width + 4 + j(), slot.y - 4 + j());
    ctx.lineTo(slot.x + slot.width + 4 + j(), slot.y + slot.height + 4 + j());
    ctx.lineTo(slot.x - 4 + j(), slot.y + slot.height + 4 + j());
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  // Tiny hearts tucked between the shots
  for (let i = 0; i < spec.slots.length - 1; i += 1) {
    const a = spec.slots[i];
    const b = spec.slots[i + 1];
    if (!a || !b) continue;
    drawInkHeart(ctx, width / 2, (a.y + a.height + b.y) / 2, 14, INK, BLUSH);
  }

  // Handwritten note, date and bottom bow
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  drawFittedText(ctx, meta.caption, width / 2, 1494, width - 160, 60, 30, (size) => `700 ${size}px ${HAND_FONT}`);
  ctx.fillStyle = INK_SOFT;
  drawFittedText(ctx, meta.dateLabel, width / 2, 1552, width - 220, 34, 22, (size) => `600 ${size}px ${HAND_FONT}`);
  ctx.restore();

  drawInkBow(ctx, width / 2, 1632, 30);
  drawStudioImprint(ctx, width / 2, 1716, INK_SOFT, 15, HAND_FONT);
}
