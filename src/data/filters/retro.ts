import type { Filter } from "../../lib/types";

const retro: Filter = {
  id: "retro",
  name: "Retro",
  css: "contrast(1.08) saturate(1.25) sepia(0.18) hue-rotate(-8deg) brightness(1.03)",
  grain: 0.1,
  vignette: 0.3,
  sortOrder: 1,
};

export default retro;
