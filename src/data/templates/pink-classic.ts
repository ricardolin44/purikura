import { BRAND_NAME, DEFAULT_PHOTO_COUNT } from "../../lib/config";
import type { Template } from "../../lib/types";

const pink: Template = {
  id: "pink-classic",
  name: "pink",
  layout: "vertical-strip",
  photoCount: DEFAULT_PHOTO_COUNT,
  orientation: "portrait",
  sortOrder: 1,
  frame: {
    backgroundColor: "#F9DCE7",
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
    textColor: "#D6558A",
    fontFamily: "mono",
  },
};

export default pink;
