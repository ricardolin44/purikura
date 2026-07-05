import { BRAND_NAME, DEFAULT_PHOTO_COUNT } from "../../lib/config";
import type { Template } from "../../lib/types";

/** The classic photobooth look: black paper, white frames, cream label. */
const noir: Template = {
  id: "noir-classic",
  name: "noir",
  layout: "vertical-strip",
  photoCount: DEFAULT_PHOTO_COUNT,
  orientation: "portrait",
  sortOrder: 7,
  frame: {
    backgroundColor: "#211F1D",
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
    textColor: "#F5F1EC",
    fontFamily: "mono",
  },
};

export default noir;
