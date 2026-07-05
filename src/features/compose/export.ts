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
