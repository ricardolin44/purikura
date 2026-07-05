import { STRIP } from "../../lib/config";
import type { Filter, Shot, Template } from "../../lib/types";
import { computeLayout, insetRect, type Rect } from "./layout";

export type RenderOptions = {
  template: Template;
  filter: Filter;
  shots: (Shot | null)[];
  /** 1 = full print resolution (600×1800 @ 300 DPI). Use less for previews. */
  scale?: number;
  date?: Date;
};

/** Renders the full strip to an offscreen canvas. */
export async function renderStrip({
  template,
  filter,
  shots,
  scale = 1,
  date = new Date(),
}: RenderOptions): Promise<HTMLCanvasElement> {
  const { renderWidth: W, renderHeight: H } = STRIP;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not supported in this browser");
  ctx.scale(scale, scale);

  // strip paper
  ctx.fillStyle = template.frame.backgroundColor;
  ctx.fillRect(0, 0, W, H);

  const layout = computeLayout(template);
  const bitmaps = await Promise.all(
    shots.slice(0, template.photoCount).map((s) => (s ? createImageBitmap(s.blob) : null)),
  );
  const noise = filter.grain ? makeNoiseCanvas() : null;

  layout.photos.forEach((rect, i) => {
    const { borderWidth, cornerRadius, accentColor } = template.frame;

    // accent border frame
    roundRectPath(ctx, rect, cornerRadius);
    ctx.fillStyle = accentColor;
    ctx.fill();

    const inner = insetRect(rect, borderWidth);
    const innerRadius = Math.max(0, cornerRadius - borderWidth);
    ctx.save();
    roundRectPath(ctx, inner, innerRadius);
    ctx.clip();

    const bitmap = bitmaps[i];
    if (bitmap) {
      ctx.filter = filter.css;
      drawCover(ctx, bitmap, inner);
      ctx.filter = "none";
      if (filter.vignette) drawVignette(ctx, inner, filter.vignette);
      if (noise && filter.grain) drawGrain(ctx, noise, inner, filter.grain);
    } else {
      // empty slot placeholder (only visible mid-capture)
      ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
      ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
    }
    ctx.restore();
  });

  await drawFooter(ctx, template, layout.footer, date);
  await drawDecorations(ctx, template);

  bitmaps.forEach((b) => b?.close());
  return canvas;
}

// ---- pieces ----------------------------------------------------------------

function roundRectPath(ctx: CanvasRenderingContext2D, rect: Rect, radius: number) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, radius);
}

/** Draws the bitmap covering the rect (center-crop, like CSS object-fit: cover). */
function drawCover(ctx: CanvasRenderingContext2D, bitmap: ImageBitmap, rect: Rect) {
  const scale = Math.max(rect.w / bitmap.width, rect.h / bitmap.height);
  const cw = rect.w / scale;
  const ch = rect.h / scale;
  const sx = (bitmap.width - cw) / 2;
  const sy = (bitmap.height - ch) / 2;
  ctx.drawImage(bitmap, sx, sy, cw, ch, rect.x, rect.y, rect.w, rect.h);
}

function drawVignette(ctx: CanvasRenderingContext2D, rect: Rect, strength: number) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const gradient = ctx.createRadialGradient(
    cx,
    cy,
    Math.min(rect.w, rect.h) * 0.35,
    cx,
    cy,
    Math.hypot(rect.w, rect.h) / 2,
  );
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, `rgba(0,0,0,${strength * 0.55})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
}

/** Small tileable gray-noise canvas, overlaid at low opacity for film grain. */
function makeNoiseCanvas(size = 128): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = Math.floor(Math.random() * 256);
    image.data[i] = v;
    image.data[i + 1] = v;
    image.data[i + 2] = v;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function drawGrain(
  ctx: CanvasRenderingContext2D,
  noise: HTMLCanvasElement,
  rect: Rect,
  opacity: number,
) {
  const pattern = ctx.createPattern(noise, "repeat");
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = pattern;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

export function formatStripDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}

async function drawFooter(
  ctx: CanvasRenderingContext2D,
  template: Template,
  footer: Rect,
  date: Date,
) {
  const { showBranding, showDate, brandingText, textColor } = template.footer;
  if (!showBranding && !showDate) return;

  // make sure Space Mono is ready before drawing to canvas
  await Promise.all([
    document.fonts.load('700 34px "Space Mono"'),
    document.fonts.load('400 24px "Space Mono"'),
  ]).catch(() => {});

  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  const cx = footer.x + footer.w / 2;
  let y = footer.y + footer.h * (showBranding && showDate ? 0.38 : 0.5);

  if (showBranding && brandingText) {
    ctx.font = '700 34px "Space Mono"';
    ctx.textBaseline = showDate ? "alphabetic" : "middle";
    ctx.fillText(brandingText, cx, y);
    y += 40;
  }
  if (showDate) {
    ctx.font = '400 24px "Space Mono"';
    ctx.textBaseline = showBranding ? "alphabetic" : "middle";
    ctx.fillText(formatStripDate(date), cx, showBranding ? y : footer.y + footer.h * 0.5);
  }
}

const decorationCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  let cached = decorationCache.get(src);
  if (!cached) {
    cached = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load decoration ${src}`));
      img.src = src;
    });
    decorationCache.set(src, cached);
  }
  return cached;
}

async function drawDecorations(ctx: CanvasRenderingContext2D, template: Template) {
  if (!template.decorations?.length) return;
  const { renderWidth: W, renderHeight: H } = STRIP;
  for (const dec of template.decorations) {
    try {
      const img = await loadImage(dec.src);
      const w = img.naturalWidth * dec.scale;
      const h = img.naturalHeight * dec.scale;
      ctx.save();
      ctx.translate(dec.x * W, dec.y * H);
      ctx.rotate((dec.rotation * Math.PI) / 180);
      if (dec.anchor === "corner") ctx.drawImage(img, 0, 0, w, h);
      else ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    } catch {
      // a missing sticker should never break the strip render
    }
  }
}
