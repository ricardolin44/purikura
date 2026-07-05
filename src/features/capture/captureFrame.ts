import type { Shot } from "../../lib/types";

/**
 * Grabs the current video frame, center-cropped to the target aspect ratio,
 * at the camera's native resolution (so 300 DPI exports stay sharp).
 * Mirrored by default to match the preview — the way a mirror (and every
 * purikura booth) behaves.
 */
export async function captureFrame(
  video: HTMLVideoElement,
  aspect: number,
  mirror = true,
): Promise<Shot> {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) throw new Error("Camera is not ready yet");

  let cw = vw;
  let ch = vw / aspect;
  if (ch > vh) {
    ch = vh;
    cw = vh * aspect;
  }
  const sx = (vw - cw) / 2;
  const sy = (vh - ch) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cw);
  canvas.height = Math.round(ch);
  const ctx = canvas.getContext("2d")!;
  if (mirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, sx, sy, cw, ch, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("Failed to capture the frame");

  return {
    blob,
    url: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
  };
}
