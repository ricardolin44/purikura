import type { Template } from "../../lib/types";
import { assertValid } from "../../lib/validate";

/**
 * Auto-registration: every `*.ts` file in this folder (except this index)
 * that default-exports a Template appears in the theme picker automatically.
 */
const modules = import.meta.glob<{ default: Template }>(["./*.ts", "!./index.ts"], {
  eager: true,
});

const seen = new Set<string>();

export const templates: Template[] = Object.entries(modules)
  .map(([path, mod]) => {
    const template = mod.default;
    assertValid("template", template, `(src/data/templates/${path.slice(2)})`);
    if (seen.has(template.id)) {
      throw new Error(`Duplicate template id "${template.id}" in ${path}`);
    }
    seen.add(template.id);
    return template;
  })
  .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999) || a.name.localeCompare(b.name));

export function getTemplate(id: string | null | undefined): Template | undefined {
  return templates.find((t) => t.id === id);
}
