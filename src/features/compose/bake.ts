import type { Filter, SavedStrip, Shot, Template } from "../../lib/types";
import { renderStrip } from "./render";

/**
 * Renders the strip once at full print resolution with its chosen filter
 * baked in, and returns a gallery entry. The filter is committed — the saved
 * strip carries only the finished image, so previewing it later needs no
 * re-render and no filter picker.
 */
export async function bakeStrip(
  template: Template,
  filter: Filter,
  shots: (Shot | null)[],
  date = new Date(),
): Promise<SavedStrip> {
  const canvas = await renderStrip({ template, filter, shots, scale: 1, date });
  return {
    id: crypto.randomUUID(),
    templateId: template.id,
    filterId: filter.id,
    image: canvas.toDataURL("image/png"),
    takenAt: Date.now(),
  };
}
