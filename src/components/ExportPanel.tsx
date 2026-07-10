import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { getFilter } from "../data/filters";
import { exportPdf, exportPng } from "../features/compose/export";
import type { Shot, Template } from "../lib/types";
import FilterCarousel from "./FilterCarousel";
import PillButton from "./PillButton";
import StripPreview from "./StripPreview";

type Busy = "png" | "pdf" | "sheet" | null;

type Props = {
  template: Template;
  shots: (Shot | null)[];
  filterId: string;
  onFilterChange: (id: string) => void;
  /** Extra actions rendered under the export buttons (retake links etc.). */
  children?: ReactNode;
  /** Play the playful tilt-in on the strip. Off inside a modal, where it
   * fights the popup's own open animation. Default on. */
  animateStrip?: boolean;
  /** Gate the (heavy) filter-thumbnail rendering. Set false while a container
   * animation is running, then flip true. Default true. */
  carouselReady?: boolean;
};

/** Strip preview + filter carousel + PNG/PDF downloads — used by the solo
 * result page, the together-mode finale, and the gallery lightbox. */
export default function ExportPanel({
  template,
  shots,
  filterId,
  onFilterChange,
  children,
  animateStrip = true,
  carouselReady = true,
}: Props) {
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);

  const filter = getFilter(filterId);
  const input = { template, filter, shots };

  async function download(kind: Exclude<Busy, null>) {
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
        initial={animateStrip ? { opacity: 0, rotate: -6, y: 24 } : false}
        animate={{ opacity: 1, rotate: -2, y: 0 }}
        transition={animateStrip ? { type: "spring", duration: 0.9 } : { duration: 0 }}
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
          ready={carouselReady}
        />

        <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
          <PillButton onClick={() => download("png")} disabled={busy !== null}>
            {busy === "png" ? "saving…" : "download PNG"}
          </PillButton>
          <PillButton variant="secondary" onClick={() => download("pdf")} disabled={busy !== null}>
            {busy === "pdf" ? "saving…" : "PDF · 2×6 strip"}
          </PillButton>
          <PillButton variant="secondary" onClick={() => download("sheet")} disabled={busy !== null}>
            {busy === "sheet" ? "saving…" : "PDF · 4×6 sheet"}
          </PillButton>
        </div>
        {error && <p className="font-mono text-xs text-pink-strong">{error}</p>}

        {children}
      </div>
    </div>
  );
}
