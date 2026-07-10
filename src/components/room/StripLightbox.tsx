import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getTemplate } from "../../data/templates";
import type { SavedStrip } from "../../lib/types";
import ExportPanel from "../ExportPanel";

type Props = {
  strip: SavedStrip | null;
  onClose: () => void;
};

/**
 * Full-screen viewer for a saved gallery strip. The filter is re-selectable
 * here (starting from the one it was saved with), and the same PNG/PDF
 * downloads are available as on the main finale.
 */
export default function StripLightbox({ strip, onClose }: Props) {
  const [filterId, setFilterId] = useState(strip?.filterId ?? "none");
  // Hold the filter-thumbnail rendering until the popup has finished opening,
  // so the open animation runs on a free main thread.
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (strip) setFilterId(strip.filterId);
  }, [strip]);

  useEffect(() => {
    if (!strip) {
      setOpened(false);
      return;
    }
    const t = setTimeout(() => setOpened(true), 260);
    return () => clearTimeout(t);
  }, [strip?.id]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const template = strip ? getTemplate(strip.templateId) : undefined;

  return (
    <AnimatePresence>
      {strip && template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", duration: 0.4 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-cream p-6 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 font-mono text-sm text-muted transition-colors hover:border-ink/40 hover:text-ink"
            >
              ✕
            </button>
            <ExportPanel
              template={template}
              shots={strip.shots}
              filterId={filterId}
              onFilterChange={setFilterId}
              animateStrip={false}
              carouselReady={opened}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
