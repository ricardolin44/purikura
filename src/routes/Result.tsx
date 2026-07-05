import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import BrandHeader from "../components/BrandHeader";
import FilterCarousel from "../components/FilterCarousel";
import PillButton from "../components/PillButton";
import StripPreview from "../components/StripPreview";
import { getFilter } from "../data/filters";
import { getTemplate } from "../data/templates";
import { exportPdf, exportPng } from "../features/compose/export";
import { useBoothStore } from "../store/boothStore";

type Busy = "png" | "pdf" | "sheet" | null;

export default function Result() {
  const navigate = useNavigate();
  const { templateId, filterId, shots, setFilter, reset } = useBoothStore();
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);

  const template = getTemplate(templateId);
  const complete =
    !!template &&
    shots.length === template.photoCount &&
    shots.every((shot) => shot !== null);

  if (!template || !complete) return <Navigate to="/booth" replace />;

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
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 flex-col items-center gap-8 px-6 pb-16 pt-2 lg:flex-row lg:items-center lg:justify-center lg:gap-16">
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
            onSelect={setFilter}
          />

          <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
            <PillButton onClick={() => download("png")} disabled={busy !== null}>
              {busy === "png" ? "saving…" : "download PNG"}
            </PillButton>
            <PillButton
              variant="secondary"
              onClick={() => download("pdf")}
              disabled={busy !== null}
            >
              {busy === "pdf" ? "saving…" : "PDF · 2×6 strip"}
            </PillButton>
            <PillButton
              variant="secondary"
              onClick={() => download("sheet")}
              disabled={busy !== null}
            >
              {busy === "sheet" ? "saving…" : "PDF · 4×6 sheet"}
            </PillButton>
          </div>
          {error && <p className="font-mono text-xs text-pink-strong">{error}</p>}

          <div className="flex gap-5 font-mono text-xs text-muted">
            <button
              type="button"
              onClick={() => navigate("/booth")}
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              ↺ retake shots
            </button>
            <button
              type="button"
              onClick={() => {
                reset();
                navigate("/booth");
              }}
              className="underline-offset-2 hover:text-ink hover:underline"
            >
              + new strip
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
