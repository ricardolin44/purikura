import { BRAND_NAME, DEFAULT_PHOTO_COUNT } from "../../lib/config";
import type { Template } from "../../lib/types";

const mint: Template = {
  id: "mint-classic",
  name: "mint",
  layout: "vertical-strip",
  photoCount: DEFAULT_PHOTO_COUNT,
  orientation: "portrait",
  sortOrder: 3,
  frame: {
    backgroundColor: "#DCEFE5",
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
    textColor: "#4FA97D",
    fontFamily: "mono",
  },
};

export default mint;
