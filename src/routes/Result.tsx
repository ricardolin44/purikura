import { Navigate, useNavigate } from "react-router-dom";
import BrandHeader from "../components/BrandHeader";
import ExportPanel from "../components/ExportPanel";
import { getTemplate } from "../data/templates";
import { useBoothStore } from "../store/boothStore";

export default function Result() {
  const navigate = useNavigate();
  const { templateId, filterId, shots, setFilter, reset } = useBoothStore();

  const template = getTemplate(templateId);
  const complete =
    !!template &&
    shots.length === template.photoCount &&
    shots.every((shot) => shot !== null);

  if (!template || !complete) return <Navigate to="/booth" replace />;

  return (
    <div className="flex min-h-full flex-col">
      <BrandHeader />
      <main className="flex flex-1 flex-col justify-center pb-16 pt-2">
        <ExportPanel
          template={template}
          shots={shots}
          filterId={filterId}
          onFilterChange={setFilter}
        >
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
        </ExportPanel>
      </main>
    </div>
  );
}
