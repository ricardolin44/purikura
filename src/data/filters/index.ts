import type { Filter } from "../../lib/types";
import { assertValid } from "../../lib/validate";

/**
 * Auto-registration: every `*.ts` file in this folder (except this index)
 * that default-exports a Filter appears in the filter carousel automatically.
 */
const modules = import.meta.glob<{ default: Filter }>(["./*.ts", "!./index.ts"], {
  eager: true,
});

const seen = new Set<string>();

export const filters: Filter[] = Object.entries(modules)
  .map(([path, mod]) => {
    const filter = mod.default;
    assertValid("filter", filter, `(src/data/filters/${path.slice(2)})`);
    if (seen.has(filter.id)) {
      throw new Error(`Duplicate filter id "${filter.id}" in ${path}`);
    }
    seen.add(filter.id);
    return filter;
  })
  .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || a.name.localeCompare(b.name));

export function getFilter(id: string | null | undefined): Filter {
  return filters.find((f) => f.id === id) ?? filters[0];
}
