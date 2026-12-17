import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { getFilter } from "../data/filters";
import {
  canShareFiles,
  exportPdf,
  exportPng,
  shareFile,
  stripPngFile,
} from "../features/compose/export";
import { addToFutariAlbum } from "../features/futari/handoff";
import { FUTARI_MODE } from "../lib/base";
import type { Shot, Template } from "../lib/types";
import FilterCarousel from "./FilterCarousel";
import PillButton from "./PillButton";
import StripPreview from "./StripPreview";

type Busy = "album" | "png" | "pdf" | "sheet" | "share" | null;

type Props = {
  template: Template;
  shots: (Shot | null)[];
  filterId: string;
  onFilterChange: (id: string) => void;
  /** Extra actions rendered under the export buttons (retake links etc.). */
  children?: ReactNode;
};

/** Strip preview + filter carousel + PNG/PDF downloads — used by the solo
 * result page and the together-mode finale. */
export default function ExportPanel({
  template,
  shots,
  filterId,
  onFilterChange,
  children,
}: Props) {
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);

  const filter = getFilter(filterId);
  const input = { template, filter, shots };
  const canShare = canShareFiles();
  // A rendered strip waiting for a second tap (the browser wanted the share on a tap).
  const [ready, setReady] = useState<File | null>(null);
  useEffect(() => setReady(null), [filterId, template, shots]);

  async function share() {
    setBusy("share");
    setError(null);
    try {
      const file = ready ?? (await stripPngFile(input));
      const result = await shareFile(file);
      setReady(result === "again" ? file : null);
    } catch (err) {
      console.error(err);
      setError("sharing didn't work — try download PNG instead.");
    } finally {
      setBusy(null);
    }
  }

  // Futari mode: the strip goes straight into Futari's "New memory" sheet.
  async function addToAlbum() {
    setBusy("album");
    setError(null);
    try {
      await addToFutariAlbum(await stripPngFile(input));
      // the page is navigating to Futari; stay "busy" so nobody taps twice
    } catch (err) {
      console.error(err);
      setError("couldn't reach the album — download PNG or share still work.");
      setBusy(null);
    }
  }

  async function download(kind: "png" | "pdf" | "sheet") {
    setBusy(kind);
    setError(null);
    try {
      if (kind === "png") await exportPng(input);
      else await exportPdf(input, kind === "pdf" ? "strip" : "sheet");
    } catch (err) {
      console.error(err);
      setError("export failed — please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-8 px-6 lg:flex-row lg:items-center lg:justify-center lg:gap-16">
      <motion.div
        initial={{ opacity: 0, rotate: -6, y: 24 }}
        animate={{ opacity: 1, rotate: -2, y: 0 }}
        transition={{ type: "spring", duration: 0.9 }}
      >
        <StripPreview
          template={template}
          filter={filter}
          shots={shots}
          className="max-h-[62vh] w-auto lg:max-h-[74vh]"
        />
      </motion.div>

      <div className="flex w-full max-w-lg flex-col items-center gap-6 text-center lg:items-start lg:text-left">
        <div>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">
            pick a <span className="text-pink-strong">filter</span>
          </h1>
          <p className="mt-3 text-muted">then take your strip home.</p>
        </div>

        <FilterCarousel
          template={template}
          shots={shots}
          selectedId={filter.id}
          onSelect={onFilterChange}
        />

        <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
          {FUTARI_MODE && (
            <PillButton onClick={() => void addToAlbum()} disabled={busy !== null}>
              {busy === "album" ? "adding…" : "add to our album ♡"}
            </PillButton>
          )}
          <PillButton
            variant={FUTARI_MODE ? "secondary" : "primary"}
            onClick={() => download("png")}
            disabled={busy !== null}
          >
            {busy === "png" ? "saving…" : "download PNG"}
          </PillButton>
          <PillButton variant="secondary" onClick={() => download("pdf")} disabled={busy !== null}>
            {busy === "pdf" ? "saving…" : "PDF · 2×6 strip"}
          </PillButton>
          <PillButton variant="secondary" onClick={() => download("sheet")} disabled={busy !== null}>
            {busy === "sheet" ? "saving…" : "PDF · 4×6 sheet"}
          </PillButton>
          {canShare && (
            <PillButton variant="secondary" onClick={() => void share()} disabled={busy !== null}>
              {busy === "share" ? "getting it ready…" : ready ? "tap again to share" : "share"}
            </PillButton>
          )}
        </div>
        {canShare && !FUTARI_MODE && (
          <p className="text-xs text-muted">
            share sends the PNG to another app: your photos, a chat, or an app like Futari.
          </p>
        )}
        {error && <p className="font-mono text-xs text-pink-strong">{error}</p>}

        {children}
      </div>
    </div>
  );
}
