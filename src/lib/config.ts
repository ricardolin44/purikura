/**
 * One place for the knobs that are most likely to change.
 * "instax" is a Fujifilm trademark — if this app ever goes public,
 * renaming the product is a one-line change here.
 */
export const BRAND_NAME = "instax purikura";

export const DEFAULT_PHOTO_COUNT = 4;

/** Print geometry: a classic 2×6 inch photo strip at 300 DPI. */
export const STRIP = {
  widthIn: 2,
  heightIn: 6,
  dpi: 300,
  /** Render-space pixel size derived from the print target (2in × 300dpi). */
  renderWidth: 600,
  renderHeight: 1800,
  /** Height (render px) reserved at the bottom of the strip for date + branding. */
  footerHeight: 150,
} as const;

/** The two-strips-side-by-side print sheet. */
export const SHEET = { widthIn: 4, heightIn: 6 } as const;
