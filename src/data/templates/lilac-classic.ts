import { BRAND_NAME, DEFAULT_PHOTO_COUNT } from "../../lib/config";
import type { Template } from "../../lib/types";

const lilac: Template = {
  id: "lilac-classic",
  name: "lilac",
  layout: "vertical-strip",
  photoCount: DEFAULT_PHOTO_COUNT,
  orientation: "portrait",
  sortOrder: 5,
  frame: {
    backgroundColor: "#E8DFF6",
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
    textColor: "#8A68C8",
    fontFamily: "mono",
  },
};

export default lilac;
