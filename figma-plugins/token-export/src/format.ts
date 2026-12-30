/** Figma variables as code: CSS variables, a Tailwind CSS v4 @theme, or JSON in the Lite token format. */

export type Unit = "" | "px" | "ms";
export type Value =
  | { kind: "color"; hex: string }
  | { kind: "number"; value: number; unit: Unit }
  | { kind: "string"; value: string }
  | { kind: "boolean"; value: boolean }
  | { kind: "alias"; name: string };
/** The token types of the Lite format that a Figma variable can hold. */
export type TokenType = "color" | "dimension" | "duration" | "number" | "fontWeight" | "fontFamily" | "string" | "boolean";
export type ExportVariable = { name: string; type: TokenType; values: Record<string, Value> };
export type ExportCollection = { name: string; modes: { id: string; name: string }[]; variables: ExportVariable[] };
export type Format = "css" | "tailwind" | "json";

/** What a variable's number or text is. Figma has no type for time, so `motion/*` and `duration/*` are read by name. */
export function tokenType(name: string, resolved: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN", scopes: readonly string[]): TokenType {
  if (resolved === "COLOR") return "color";
  if (resolved === "BOOLEAN") return "boolean";
  if (resolved === "STRING") return scopes.includes("FONT_FAMILY") ? "fontFamily" : "string";
  if (/^(motion|duration)\//i.test(name)) return "duration";
  if (scopes.includes("FONT_WEIGHT")) return "fontWeight";
  return scopes.includes("OPACITY") || scopes.includes("LINE_HEIGHT") ? "number" : "dimension";
}

export const unitOf = (type: TokenType): Unit => (type === "duration" ? "ms" : type === "dimension" ? "px" : "");

/** `color/primary-hover` → `--color-primary-hover`. */
export const cssName = (name: string) =>
  `--${name
    .trim()
    .toLowerCase()
    .replace(/[\s/.]+/g, "-")
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/-+/g, "-")}`;

function cssValue(v: Value): string {
  switch (v.kind) {
    case "color":
      return v.hex.toLowerCase();
    case "number":
      return `${Math.round(v.value * 1000) / 1000}${v.value === 0 && v.unit === "px" ? "" : v.unit}`;
    case "string":
      return JSON.stringify(v.value);
    case "boolean":
      return String(v.value);
    case "alias":
      return `var(${cssName(v.name)})`;
  }
}

function tokenValue(v: Value): string | number | boolean {
  switch (v.kind) {
    case "color":
      return v.hex.toLowerCase();
    case "number":
      return v.unit ? `${v.value}${v.unit}` : v.value;
    case "string":
    case "boolean":
      return v.value;
    case "alias":
      return `{${v.name.replace(/\//g, ".")}}`;
  }
}

/** Two variables that become the same CSS name, such as `color/fg` and `color fg`. */
export function duplicateName(c: ExportCollection) {
  const seen = new Map<string, string>();
  for (const v of c.variables) {
    const key = cssName(v.name);
    if (seen.has(key)) return v.name;
    seen.set(key, v.name);
  }
  return null;
}

const isDark = (name: string) => /dark/i.test(name);

/**
 * The first mode is the default (`:root` or `@theme`). A mode named Dark follows the system setting; any other mode
 * is scoped to `[data-mode="<name>"]`. Later modes list only the variables that differ.
 */
export function exportCollection(c: ExportCollection, format: Format): string {
  if (format === "json") {
    const tree: Record<string, unknown> = {};
    for (const v of c.variables) {
      const path = v.name.split("/").map((p) => p.trim());
      let node = tree;
      for (const key of path.slice(0, -1)) node = (node[key] ??= {}) as Record<string, unknown>;
      const [first, ...rest] = c.modes;
      const token: Record<string, unknown> = { $type: v.type, $value: tokenValue(v.values[first.id]) };
      if (rest.length)
        token.$extensions = {
          "liteds.modes": Object.fromEntries(c.modes.map((m) => [m.name.toLowerCase(), tokenValue(v.values[m.id])])),
        };
      node[path[path.length - 1]] = token;
    }
    return `${JSON.stringify(tree, null, 2)}\n`;
  }
  const [first, ...rest] = c.modes;
  const line = (v: ExportVariable, mode: string, indent: string) => `${indent}${cssName(v.name)}: ${cssValue(v.values[mode])};`;
  const blocks = [`${format === "css" ? ":root" : "@theme"} {\n${c.variables.map((v) => line(v, first.id, "  ")).join("\n")}\n}`];
  for (const mode of rest) {
    const changed = c.variables.filter((v) => cssValue(v.values[mode.id]) !== cssValue(v.values[first.id]));
    if (!changed.length) continue;
    blocks.push(
      isDark(mode.name)
        ? `@media (prefers-color-scheme: dark) {\n  :root {\n${changed.map((v) => line(v, mode.id, "    ")).join("\n")}\n  }\n}`
        : `[data-mode="${mode.name.toLowerCase()}"] {\n${changed.map((v) => line(v, mode.id, "  ")).join("\n")}\n}`,
    );
  }
  return `${blocks.join("\n\n")}\n`;
}

export const EXTENSION: Record<Format, string> = { css: "css", tailwind: "css", json: "json" };
