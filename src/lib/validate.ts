import type { Filter, Template } from "./types";

/**
 * Lightweight runtime validation for the data-driven configs, so a broken
 * template/filter file fails loudly at load with a readable message instead
 * of rendering garbage.
 */

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function check(errors: string[], ok: boolean, message: string) {
  if (!ok) errors.push(message);
}

export function validateTemplate(t: unknown): string[] {
  const errors: string[] = [];
  if (typeof t !== "object" || t === null) return ["template is not an object"];
  const o = t as Record<string, unknown>;

  check(errors, isNonEmptyString(o.id), "id must be a non-empty string");
  check(errors, isNonEmptyString(o.name), "name must be a non-empty string");
  check(errors, o.layout === "vertical-strip", `unknown layout "${String(o.layout)}"`);
  check(
    errors,
    isFiniteNumber(o.photoCount) && Number.isInteger(o.photoCount) && o.photoCount >= 1 && o.photoCount <= 8,
    "photoCount must be an integer between 1 and 8",
  );
  check(errors, o.orientation === "portrait", `unknown orientation "${String(o.orientation)}"`);

  const frame = o.frame as Record<string, unknown> | undefined;
  if (typeof frame !== "object" || frame === null) {
    errors.push("frame is missing");
  } else {
    check(errors, isNonEmptyString(frame.backgroundColor), "frame.backgroundColor must be a color string");
    check(errors, isNonEmptyString(frame.accentColor), "frame.accentColor must be a color string");
    for (const key of ["borderWidth", "padding", "gap", "cornerRadius"] as const) {
      check(errors, isFiniteNumber(frame[key]) && (frame[key] as number) >= 0, `frame.${key} must be a number >= 0`);
    }
  }

  const footer = o.footer as Record<string, unknown> | undefined;
  if (typeof footer !== "object" || footer === null) {
    errors.push("footer is missing");
  } else {
    check(errors, typeof footer.showDate === "boolean", "footer.showDate must be a boolean");
    check(errors, typeof footer.showBranding === "boolean", "footer.showBranding must be a boolean");
    check(errors, typeof footer.brandingText === "string", "footer.brandingText must be a string");
    check(errors, isNonEmptyString(footer.textColor), "footer.textColor must be a color string");
    check(errors, footer.fontFamily === "mono", `unknown footer.fontFamily "${String(footer.fontFamily)}"`);
  }

  if (o.decorations !== undefined) {
    if (!Array.isArray(o.decorations)) {
      errors.push("decorations must be an array");
    } else {
      o.decorations.forEach((d: unknown, i: number) => {
        const dec = d as Record<string, unknown>;
        check(errors, isNonEmptyString(dec?.src), `decorations[${i}].src must be a path string`);
        for (const key of ["x", "y", "scale", "rotation"] as const) {
          check(errors, isFiniteNumber(dec?.[key]), `decorations[${i}].${key} must be a number`);
        }
      });
    }
  }

  return errors;
}

export function validateFilter(f: unknown): string[] {
  const errors: string[] = [];
  if (typeof f !== "object" || f === null) return ["filter is not an object"];
  const o = f as Record<string, unknown>;

  check(errors, isNonEmptyString(o.id), "id must be a non-empty string");
  check(errors, isNonEmptyString(o.name), "name must be a non-empty string");
  check(errors, isNonEmptyString(o.css), 'css must be a ctx.filter string (use "none" for original)');
  for (const key of ["grain", "vignette"] as const) {
    if (o[key] !== undefined) {
      check(errors, isFiniteNumber(o[key]) && (o[key] as number) >= 0 && (o[key] as number) <= 1, `${key} must be between 0 and 1`);
    }
  }
  return errors;
}

export function assertValid(kind: "template" | "filter", value: Template | Filter, source: string) {
  const errors = kind === "template" ? validateTemplate(value) : validateFilter(value);
  if (errors.length > 0) {
    throw new Error(`Invalid ${kind} config ${source}:\n- ${errors.join("\n- ")}`);
  }
}
