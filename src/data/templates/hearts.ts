import { BRAND_NAME, DEFAULT_PHOTO_COUNT } from "../../lib/config";
import type { Template } from "../../lib/types";

/** Pink paper sprinkled with heart + sparkle stickers — full purikura flavor. */
const hearts: Template = {
  id: "hearts",
  name: "hearts",
  layout: "vertical-strip",
  photoCount: DEFAULT_PHOTO_COUNT,
  orientation: "portrait",
  sortOrder: 4,
  frame: {
    backgroundColor: "#FBE9F0",
    accentColor: "#FFFFFF",
    borderWidth: 8,
    padding: 40,
    gap: 26,
    cornerRadius: 10,
  },
  footer: {
    showDate: true,
    showBranding: true,
    brandingText: BRAND_NAME,
    textColor: "#E0699A",
    fontFamily: "mono",
  },
  decorations: [
    { src: "/decorations/heart-pink.png", x: 0.08, y: 0.022, scale: 0.26, rotation: -18 },
    { src: "/decorations/sparkle-gold.png", x: 0.93, y: 0.018, scale: 0.18, rotation: 12 },
    { src: "/decorations/heart-soft.png", x: 0.95, y: 0.26, scale: 0.16, rotation: 14 },
    { src: "/decorations/sparkle-white.png", x: 0.05, y: 0.5, scale: 0.14, rotation: 0 },
    { src: "/decorations/heart-soft.png", x: 0.06, y: 0.755, scale: 0.15, rotation: -12 },
    { src: "/decorations/heart-pink.png", x: 0.9, y: 0.925, scale: 0.3, rotation: 10 },
    { src: "/decorations/sparkle-gold.png", x: 0.1, y: 0.945, scale: 0.2, rotation: 0 },
  ],
};

export default hearts;
