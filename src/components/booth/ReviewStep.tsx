import type { Template } from "../../lib/types";
import { useBoothStore } from "../../store/boothStore";
import PillButton from "../PillButton";

type Props = {
  template: Template;
  onRetakeSlot: (index: number) => void;
  onRetakeAll: () => void;
  onConfirm: () => void;
};

export default function ReviewStep({ template, onRetakeSlot, onRetakeAll, onConfirm }: Props) {
  const shots = useBoothStore((s) => s.shots);

  return (
    <div className="flex flex-col items-center gap-8 px-6 text-center">
      <div>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">
          looking <span className="text-mint-strong">cute</span>!
        </h1>
        <p className="mt-3 text-muted">retake any shot, or go style your strip.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-5">
        {shots.slice(0, template.photoCount).map((shot, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div className="w-36 overflow-hidden rounded-xl shadow-md sm:w-44">
              {shot && (
                <img
                  src={shot.url}
                  alt={`shot ${i + 1}`}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => onRetakeSlot(i)}
              className="font-mono text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              ↺ retake
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <PillButton variant="secondary" onClick={onRetakeAll}>
          retake all
        </PillButton>
        <PillButton onClick={onConfirm}>pick a filter →</PillButton>
      </div>
    </div>
  );
}
