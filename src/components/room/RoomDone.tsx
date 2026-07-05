import type { Template } from "../../lib/types";
import { useBoothStore } from "../../store/boothStore";
import ExportPanel from "../ExportPanel";

type Props = {
  template: Template;
  /** Starts a synced retake on both screens. */
  onRetake: (slots: number[]) => void;
};

/** Together-mode finale: same export panel as solo, retakes stay synced. */
export default function RoomDone({ template, onRetake }: Props) {
  const shots = useBoothStore((s) => s.shots);
  const filterId = useBoothStore((s) => s.filterId);
  const setFilter = useBoothStore((s) => s.setFilter);

  return (
    <ExportPanel template={template} shots={shots} filterId={filterId} onFilterChange={setFilter}>
      <div className="flex flex-col items-center gap-3 lg:items-start">
        <div className="flex gap-3">
          {shots.slice(0, template.photoCount).map((shot, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onRetake([i])}
              title={`retake shot ${i + 1} (runs on both screens)`}
              className="group relative h-12 w-20 overflow-hidden rounded-md border-2 border-ink/10 hover:border-pink-strong"
            >
              {shot ? (
                <img src={shot.url} alt={`shot ${i + 1}`} className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-paper font-mono text-xs text-muted">
                  ?
                </span>
              )}
              <span className="absolute inset-0 hidden items-center justify-center bg-ink/50 font-mono text-xs text-cream group-hover:flex">
                ↺
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-5 font-mono text-xs text-muted">
          <button
            type="button"
            onClick={() => onRetake(shots.map((_, i) => i))}
            className="underline-offset-2 hover:text-ink hover:underline"
          >
            ↺ retake all together
          </button>
          <span>filters are per person — pick your favorite ♡</span>
        </div>
      </div>
    </ExportPanel>
  );
}
