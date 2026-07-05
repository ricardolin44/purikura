import type { Shot } from "../../lib/types";

/**
 * Joins two captured half-frames into one side-by-side photo, so the couple
 * appears together in every strip slot. Host is always on the left on BOTH
 * clients — the two downloaded strips are identical.
 */
export async function compositeSideBySide(left: Blob, right: Blob): Promise<Shot> {
  const [l, r] = await Promise.all([createImageBitmap(left), createImageBitmap(right)]);
  const h = Math.min(l.height, r.height);
  const lw = Math.round(l.width * (h / l.height));
  const rw = Math.round(r.width * (h / r.height));

  const canvas = document.createElement("canvas");
  canvas.width = lw + rw;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(l, 0, 0, lw, h);
  ctx.drawImage(r, lw, 0, rw, h);
  l.close();
  r.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("Failed to composite the pair frame");

  return { blob, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height };
}
