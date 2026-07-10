import { useEffect, useState } from "react";
import { filters } from "../data/filters";
import { renderStripImage } from "../features/compose/render";
import type { Shot, Template } from "../lib/types";

type Props = {
  template: Template;
  shots: (Shot | null)[];
  selectedId: string;
  onSelect: (id: string) => void;
  /** Hold off compositing thumbnails until the container has finished
   * animating in (avoids starving a popup's open animation). Default true. */
  ready?: boolean;
};

/** Horizontal filter picker: each option shows the whole strip in that filter. */
export default function FilterCarousel({ template, shots, selectedId, onSelect, ready = true }: Props) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!ready) return;
    let active = true;
    // Wait a frame before compositing so a mount/open animation isn't starved,
    // then render the selected filter first so the visible state settles fast.
    // Renders are cached, so re-selecting or reopening is instant.
    const raf = requestAnimationFrame(() => {
      (async () => {
        const ordered = [...filters].sort(
          (a, b) => Number(b.id === selectedId) - Number(a.id === selectedId),
        );
        for (const filter of ordered) {
          const url = await renderStripImage({ template, filter, shots, scale: 0.16 });
          if (!active) return;
          setThumbs((prev) => ({ ...prev, [filter.id]: url }));
        }
      })().catch(console.error);
    });
    return () => {
      active = false;
      cancelAnimationFrame(raf);
    };
    // selectedId intentionally omitted: reordering mid-render would restart it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template, shots, ready]);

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
