import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getFilter } from "../../data/filters";
import {
  bakedPngFile,
  canShareFiles,
  saveStripPdf,
  saveStripPng,
  shareFile,
} from "../../features/compose/export";
import { addToFutariAlbum } from "../../features/futari/handoff";
import { FUTARI_MODE } from "../../lib/base";
import type { SavedStrip } from "../../lib/types";
import PillButton from "../PillButton";

type Props = {
  strip: SavedStrip | null;
  onClose: () => void;
};

function takenAtLabel(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Lightweight viewer for a saved gallery strip. The filter is already baked
 * into the image, so this is just the finished strip plus save options — no
 * re-rendering, no filter picker.
 */
export default function StripLightbox({ strip, onClose }: Props) {
  const [busy, setBusy] = useState<"album" | "png" | "strip" | "sheet" | "share" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canShare = canShareFiles();

  // Futari mode: this saved strip goes straight into Futari's "New memory" sheet.
  async function addToAlbum() {
    if (!strip) return;
    setBusy("album");
    setError(null);
    try {
      await addToFutariAlbum(bakedPngFile(strip.image));
    } catch (err) {
      console.error(err);
      setError("couldn't reach the album — save PNG or share still work.");
      setBusy(null);
    }
  }

  // The strip is already a PNG, so the file is made at once and the share keeps the tap.
  async function share() {
    if (!strip) return;
    setBusy("share");
    try {
      await shareFile(bakedPngFile(strip.image));
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(null);
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function save(kind: "png" | "strip" | "sheet") {
    if (!strip) return;
    setBusy(kind);
    try {
      if (kind === "png") saveStripPng(strip.image);
      else await saveStripPdf(strip.image, kind);
    } finally {
      setBusy(null);
    }
  }

  return (
    <AnimatePresence>
      {strip && (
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
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-cream p-6 shadow-2xl sm:p-10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 font-mono text-sm text-muted transition-colors hover:border-ink/40 hover:text-ink"
            >
              ✕
            </button>

            <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center sm:gap-10">
              <img
                src={strip.image}
                alt="saved photo strip"
                className="max-h-[62vh] w-auto rounded-md shadow-xl"
                draggable={false}
              />

              <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
                <div>
                  <h2 className="font-display text-3xl font-semibold">your strip</h2>
                  <p className="mt-2 font-mono text-xs text-muted">
                    {getFilter(strip.filterId).name} · {takenAtLabel(strip.takenAt)}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                  {FUTARI_MODE && (
                    <PillButton onClick={() => void addToAlbum()} disabled={busy !== null}>
                      {busy === "album" ? "adding…" : "add to our album ♡"}
                    </PillButton>
                  )}
                  <PillButton
                    variant={FUTARI_MODE ? "secondary" : "primary"}
                    onClick={() => save("png")}
                    disabled={busy !== null}
                  >
                    {busy === "png" ? "saving…" : "save PNG"}
                  </PillButton>
                  <PillButton
                    variant="secondary"
                    onClick={() => save("strip")}
                    disabled={busy !== null}
                  >
                    {busy === "strip" ? "saving…" : "PDF · 2×6 strip"}
                  </PillButton>
                  <PillButton
                    variant="secondary"
                    onClick={() => save("sheet")}
                    disabled={busy !== null}
                  >
                    {busy === "sheet" ? "saving…" : "PDF · 4×6 sheet"}
                  </PillButton>
                  {canShare && (
                    <PillButton
                      variant="secondary"
                      onClick={() => void share()}
                      disabled={busy !== null}
                    >
                      {busy === "share" ? "sharing…" : "share"}
                    </PillButton>
                  )}
                </div>
                {error && <p className="font-mono text-xs text-pink-strong">{error}</p>}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
