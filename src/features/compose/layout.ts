import { STRIP } from "../../lib/config";
import type { Template } from "../../lib/types";

export type Rect = { x: number; y: number; w: number; h: number };

export type StripLayout = {
  /** Photo frame rects (outer, including the accent border), in render space. */
  photos: Rect[];
  footer: Rect;
};

/**
 * Computes where each photo and the footer sit, in the fixed
 * 600×1800 render space. All drawing scales from this one layout.
 */
export function computeLayout(template: Template): StripLayout {
  const { renderWidth: W, renderHeight: H, footerHeight } = STRIP;
  const { padding, gap } = template.frame;
  const n = template.photoCount;

  const footerH = template.footer.showDate || template.footer.showBranding ? footerHeight : padding;
  const x = padding;
  const w = W - padding * 2;
  const photoH = (H - padding - footerH - (n - 1) * gap) / n;

  const photos: Rect[] = Array.from({ length: n }, (_, i) => ({
    x,
    y: padding + i * (photoH + gap),
    w,
    h: photoH,
  }));

  return { photos, footer: { x: 0, y: H - footerH, w: W, h: footerH } };
}

/** Aspect ratio (w/h) of the photo area inside the frame border. */
export function photoAspect(template: Template): number {
  const { photos } = computeLayout(template);
  const inner = insetRect(photos[0], template.frame.borderWidth);
  return inner.w / inner.h;
}

export function insetRect(rect: Rect, by: number): Rect {
  return { x: rect.x + by, y: rect.y + by, w: rect.w - by * 2, h: rect.h - by * 2 };
}
