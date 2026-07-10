/** A strip theme. Add a new one by dropping a file into src/data/templates/. */
export type Template = {
  id: string; // "pink-classic"
  name: string; // "pink" (shown on the picker card)
  layout: "vertical-strip"; // extensible: add "grid", "polaroid" later
  photoCount: number; // default 4
  orientation: "portrait"; // per-photo orientation
  /** Lower numbers appear first in the picker (optional, default 999). */
  sortOrder?: number;
  frame: {
    backgroundColor: string; // strip paper color
    accentColor: string; // border / inner frame color
    borderWidth: number; // px in the 600×1800 render space
    padding: number;
    gap: number; // gap between photos
    cornerRadius: number;
  };
  footer: {
    showDate: boolean; // e.g. "2026.07.06"
    showBranding: boolean;
    brandingText: string;
    textColor: string;
    fontFamily: "mono"; // instant-film printed-label feel
  };
  decorations?: Array<{
    src: string; // /decorations/heart.png
    x: number; // 0..1 relative to strip width
    y: number; // 0..1 relative to strip height
    scale: number; // multiplier on natural size, in render space
    rotation: number; // degrees
    anchor?: "corner" | "center";
  }>;
};

/** A photo filter. Add a new one by dropping a file into src/data/filters/. */
export type Filter = {
  id: string; // "film"
  name: string; // "Film"
  /** Canvas ctx.filter string, e.g. "contrast(1.05) saturate(0.9)". "none" for original. */
  css: string;
  grain?: number; // 0..1 grain overlay opacity
  vignette?: number; // 0..1
  /** Lower numbers appear first in the carousel (optional, default 999). */
  sortOrder?: number;
};

/** Together-mode room, in-memory only (Phase 2). */
export type Room = {
  code: string;
  hostPeerId: string;
  guestPeerId?: string;
  templateId: string;
  status: "waiting" | "connected" | "capturing" | "done";
};

/** One captured photo, kept client-side as a Blob + object URL. */
export type Shot = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
};

/**
 * A completed strip kept in the room's temporary gallery (in memory, this
 * session only). The chosen filter is baked into `image` at save time, so
 * previewing needs no re-rendering and no filter picker.
 */
export type SavedStrip = {
  id: string;
  templateId: string;
  filterId: string;
  /** Baked, filter-applied full-resolution strip as a PNG data URL. */
  image: string;
  takenAt: number;
};
