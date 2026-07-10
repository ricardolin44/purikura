import { useState } from "react";
import type { SavedStrip, Template } from "../../lib/types";
import { useBoothStore } from "../../store/boothStore";
import ExportPanel from "../ExportPanel";
import PillButton from "../PillButton";
import RoomGallery from "./RoomGallery";
import StripLightbox from "./StripLightbox";

type Props = {
  template: Template;
  /** Starts a synced retake on both screens. */
  onRetake: (slots: number[]) => void;
  /** Saves this strip to the room gallery and starts a fresh set, on both screens. */
  onNewSet: () => void;
};

/** Together-mode finale: export the current strip, retake together, start a
 * fresh set, or revisit any strip already taken in this room. */
export default function RoomDone({ template, onRetake, onNewSet }: Props) {
  const shots = useBoothStore((s) => s.shots);
  const filterId = useBoothStore((s) => s.filterId);
  const setFilter = useBoothStore((s) => s.setFilter);
  const gallery = useBoothStore((s) => s.gallery);

  const [viewing, setViewing] = useState<SavedStrip | null>(null);

  return (
    <>
      <ExportPanel template={template} shots={shots} filterId={filterId} onFilterChange={setFilter}>
        <div className="flex flex-col items-center gap-4 lg:items-start">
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

          <div className="mt-1 flex flex-col items-center gap-2 lg:items-start">
            <PillButton onClick={onNewSet}>take another set ♡</PillButton>
            <span className="font-mono text-xs text-muted">
              saves this strip below, then you both pick a new theme.
            </span>
          </div>

          <RoomGallery gallery={gallery} onOpen={setViewing} />
        </div>
      </ExportPanel>

      <StripLightbox strip={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
