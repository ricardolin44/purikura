import { templates } from "../../data/templates";
import { assetUrl } from "../../lib/base";
import type { Template } from "../../lib/types";

type Props = {
  value: Template | undefined;
  onPick: (template: Template) => void;
  disabled?: boolean;
};

/** The theme after (dir 1) or before (dir -1) `current`, wrapping round the list. */
export function stepTemplate(current: Template | undefined, dir: 1 | -1): Template {
  const n = templates.length;
  const i = templates.findIndex((t) => t.id === current?.id);
  if (i < 0) return templates[dir > 0 ? 0 : n - 1];
  return templates[(i + dir + n) % n];
}

/**
 * A tray of paper-coloured dots under the try-on frame: the tap-to-pick
 * companion to swiping. Each dot is a real, named button (44 px).
 */
export default function ThemeDots({ value, onPick, disabled }: Props) {
  return (
    <div className="flex max-w-full flex-col items-center gap-1">
      <p className="font-display text-2xl font-semibold" aria-live="polite">
        {value ? value.name : "pick a paper"}
      </p>
      {/* scrolls sideways on narrow phones; the half-cut last dot hints there's more */}
      <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
        <div className="mx-auto flex w-max gap-2 px-2 py-2" role="group" aria-label="themes">
          {templates.map((t) => {
            const selected = t.id === value?.id;
            const sticker = t.decorations?.[0]?.src;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onPick(t)}
                disabled={disabled}
                aria-pressed={selected}
                aria-label={t.name}
                title={t.name}
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink/10 transition-shadow disabled:opacity-40 ${
                  selected ? "ring-2 ring-ink ring-offset-2 ring-offset-cream" : ""
                }`}
                style={{ backgroundColor: t.frame.backgroundColor }}
              >
                {sticker && (
                  <img src={assetUrl(sticker)} alt="" className="h-5 w-5" draggable={false} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
