import { useEffect, useState } from "react";
import { filters } from "../data/filters";
import { renderStrip } from "../features/compose/render";
import type { Shot, Template } from "../lib/types";

type Props = {
  template: Template;
  shots: (Shot | null)[];
  selectedId: string;
  onSelect: (id: string) => void;
};

/** Horizontal filter picker: each option shows the whole strip in that filter. */
export default function FilterCarousel({ template, shots, selectedId, onSelect }: Props) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    (async () => {
      for (const filter of filters) {
        const canvas = await renderStrip({ template, filter, shots, scale: 0.16 });
        if (!active) return;
        const url = canvas.toDataURL("image/png");
        setThumbs((prev) => ({ ...prev, [filter.id]: url }));
      }
    })().catch(console.error);
    return () => {
      active = false;
    };
  }, [template, shots]);

  return (
    <div
      className="flex gap-4 overflow-x-auto px-2 py-3"
      role="radiogroup"
      aria-label="Pick a filter"
    >
      {filters.map((filter) => {
        const selected = filter.id === selectedId;
        return (
          <button
            key={filter.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(filter.id)}
            className="flex shrink-0 flex-col items-center gap-2"
          >
            <span
              className={`overflow-hidden rounded transition-all ${
                selected ? "ring-3 ring-ink" : "ring-1 ring-ink/10 hover:ring-ink/30"
              }`}
            >
              {thumbs[filter.id] ? (
                <img
                  src={thumbs[filter.id]}
                  alt=""
                  className="h-40 w-auto"
                  draggable={false}
                />
              ) : (
                <span className="block h-40 w-[54px] animate-pulse bg-paper" />
              )}
            </span>
            <span
              className={`font-mono text-xs ${
                selected ? "font-bold text-ink" : "text-muted"
              }`}
            >
              {filter.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
