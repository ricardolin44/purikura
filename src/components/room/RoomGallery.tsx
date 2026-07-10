import { motion } from "framer-motion";
import type { SavedStrip } from "../../lib/types";

type Props = {
  gallery: SavedStrip[];
  onOpen: (strip: SavedStrip) => void;
  onSaveAll: () => void;
  savingAll: boolean;
};

/** Horizontal rail of the strips already baked in this room session. Each is a
 * finished image, so thumbnails are plain <img>s — no canvas re-rendering. */
export default function RoomGallery({ gallery, onOpen, onSaveAll, savingAll }: Props) {
  if (gallery.length === 0) return null;

  return (
    <div className="flex w-full flex-col items-center gap-2 lg:items-start">
      <div className="flex items-center gap-4">
        <span className="font-mono text-xs text-muted">
          this room's strips · {gallery.length}
        </span>
        <button
          type="button"
          onClick={onSaveAll}
          disabled={savingAll}
          className="font-mono text-xs text-ink underline-offset-2 hover:underline disabled:opacity-50"
        >
          {savingAll ? "saving…" : "↓ save all (PDF)"}
        </button>
      </div>
      <div className="flex max-w-full gap-3 overflow-x-auto pb-2">
        {gallery.map((strip) => (
          <motion.button
            key={strip.id}
            type="button"
            onClick={() => onOpen(strip)}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.96 }}
            title="view & save this strip"
            className="shrink-0 rounded-md ring-1 ring-ink/10 transition-shadow hover:shadow-md"
          >
            <img
              src={strip.image}
              alt="a saved strip"
              className="w-12 rounded-md"
              draggable={false}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
