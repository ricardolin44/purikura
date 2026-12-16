import { BRAND_NAME, SHEET, STRIP } from "../../lib/config";
import type { Filter, Shot, Template } from "../../lib/types";
import { renderStrip } from "./render";

type ExportInput = {
  template: Template;
  filter: Filter;
  shots: (Shot | null)[];
};

function filename(ext: string): string {
  const slug = BRAND_NAME.replace(/\s+/g, "-").toLowerCase();
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const time = [
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
  ].join("");
  return `${slug}-${stamp}-${time}.${ext}`;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  // give the browser a beat to start the download before revoking
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function downloadDataUrl(dataUrl: string, name: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = name;
  a.click();
}

/** Downloads the strip as a full-resolution PNG (600×1800 @ 300 DPI). */
export async function exportPng(input: ExportInput): Promise<void> {
  const canvas = await renderStrip({ ...input, scale: 1 });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG export failed");
  downloadBlob(blob, filename("png"));
}

/**
 * Downloads a print-ready PDF.
 * - "strip": one 2×6 in page, the classic photostrip.
 * - "sheet": a 4×6 in page with the strip twice, side by side, plus a cut line.
 */
export async function exportPdf(input: ExportInput, kind: "strip" | "sheet"): Promise<void> {
  // jsPDF is only loaded when someone actually exports a PDF
  const { jsPDF } = await import("jspdf");
  const canvas = await renderStrip({ ...input, scale: 1 });
  const image = canvas.toDataURL("image/png");

  const { widthIn: w, heightIn: h } = STRIP;
  if (kind === "strip") {
    const pdf = new jsPDF({ unit: "in", format: [w, h], orientation: "portrait" });
    pdf.addImage(image, "PNG", 0, 0, w, h);
    pdf.save(filename("pdf"));
    return;
  }

  const pdf = new jsPDF({
    unit: "in",
    format: [SHEET.widthIn, SHEET.heightIn],
    orientation: "portrait",
  });
  pdf.addImage(image, "PNG", 0, 0, w, h);
  pdf.addImage(image, "PNG", w, 0, w, h);
  // dashed cut line between the two strips
  pdf.setDrawColor(180);
  pdf.setLineWidth(0.005);
  pdf.setLineDashPattern([0.06, 0.06], 0);
  pdf.line(w, 0, w, h);
  pdf.save(filename("pdf"));
}

// ---- sharing (to the phone's share sheet: Photos, messages, other apps) -------

export type ShareResult = "shared" | "cancelled" | "again";

/** True when this browser can hand an image file to the share sheet. */
export function canShareFiles(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") return false;
  try {
    const probe = new File([new Uint8Array([0])], "strip.png", { type: "image/png" });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/**
 * Opens the share sheet with the strip as a PNG. Browsers only allow this right after a
 * tap; if rendering took too long, the result is "again" and the next tap shares the
 * same file at once.
 */
export async function shareFile(file: File): Promise<ShareResult> {
  try {
    await navigator.share({ files: [file] });
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    if (err instanceof DOMException && err.name === "NotAllowedError") return "again";
    throw err;
  }
}

/** The finished strip (filter applied) as a PNG file, ready to share. */
export async function stripPngFile(input: ExportInput): Promise<File> {
  const canvas = await renderStrip({ ...input, scale: 1 });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("PNG export failed");
  return new File([blob], filename("png"), { type: "image/png" });
}

/** A baked strip (a PNG data URL) as a file, synchronously, so sharing keeps the tap. */
export function bakedPngFile(image: string): File {
  const [head, body = ""] = image.split(",", 2);
  const type = /data:([^;]+)/.exec(head)?.[1] ?? "image/png";
  const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return new File([bytes], filename("png"), { type });
}

// ---- baked strips (filter already applied, stored as a PNG data URL) -------

/** Saves an already-baked strip image as a PNG file. */
export function saveStripPng(image: string): void {
  downloadDataUrl(image, filename("png"));
}

/** Saves an already-baked strip image as a print-ready PDF (2×6 strip or 4×6 sheet). */
export async function saveStripPdf(image: string, kind: "strip" | "sheet"): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const { widthIn: w, heightIn: h } = STRIP;
  if (kind === "strip") {
    const pdf = new jsPDF({ unit: "in", format: [w, h], orientation: "portrait" });
    pdf.addImage(image, "PNG", 0, 0, w, h);
    pdf.save(filename("pdf"));
    return;
  }
  const pdf = new jsPDF({
    unit: "in",
    format: [SHEET.widthIn, SHEET.heightIn],
    orientation: "portrait",
  });
  pdf.addImage(image, "PNG", 0, 0, w, h);
  pdf.addImage(image, "PNG", w, 0, w, h);
  pdf.setDrawColor(180);
  pdf.setLineWidth(0.005);
  pdf.setLineDashPattern([0.06, 0.06], 0);
  pdf.line(w, 0, w, h);
  pdf.save(filename("pdf"));
}

/** Saves every strip of the session as one multi-page PDF, a strip per page. */
export async function saveAllStripsPdf(images: string[]): Promise<void> {
  if (images.length === 0) return;
  const { jsPDF } = await import("jspdf");
  const { widthIn: w, heightIn: h } = STRIP;
  const pdf = new jsPDF({ unit: "in", format: [w, h], orientation: "portrait" });
  images.forEach((image, i) => {
    if (i > 0) pdf.addPage([w, h], "portrait");
    pdf.addImage(image, "PNG", 0, 0, w, h);
  });
  pdf.save(filename("pdf"));
}
