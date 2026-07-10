import { motion } from "framer-motion";
import { getFilter } from "../../data/filters";
import { getTemplate } from "../../data/templates";
import type { SavedStrip } from "../../lib/types";
import StripPreview from "../StripPreview";

type Props = {
  gallery: SavedStrip[];
  onOpen: (strip: SavedStrip) => void;
};

/** Horizontal rail of the strips already taken in this room session. */
export default function RoomGallery({ gallery, onOpen }: Props) {
  if (gallery.length === 0) return null;

  return (
    <div className="flex w-full flex-col items-center gap-2 lg:items-start">
      <span className="font-mono text-xs text-muted">
        this room's strips · {gallery.length}
      </span>
      <div className="flex max-w-full gap-3 overflow-x-auto pb-2">
        {gallery.map((strip) => {
          const template = getTemplate(strip.templateId);
          if (!template) return null;
          return (
            <motion.button
              key={strip.id}
              type="button"
              onClick={() => onOpen(strip)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              title="view & download this strip"
              className="shrink-0 rounded-md ring-1 ring-ink/10 transition-shadow hover:shadow-md"
            >
              <StripPreview
                template={template}
                filter={getFilter(strip.filterId)}
                shots={strip.shots}
                className="w-12"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
