export const OUTPUTS = ["css", "tailwind", "json", "ts"] as const;
export type Output = (typeof OUTPUTS)[number];

type Token = { path: string[]; value: unknown };

const isAlias = (v: unknown): v is string => typeof v === "string" && /^\{[^{}]+\}$/.test(v);
const varName = (path: string[]) => `--${path.join("-")}`;

/** Every token in a W3C (`$value`), Style Dictionary (`value`) or Figma variables export tree, in file order. */
function collect(node: unknown, path: string[] = [], out: Token[] = []): Token[] {
  if (!node || typeof node !== "object" || Array.isArray(node)) return out;
  const n = node as Record<string, unknown>;
  if ("$value" in n || ("value" in n && !(n.value && typeof n.value === "object" && !Array.isArray(n.value) && "value" in (n.value as object)))) {
    out.push({ path, value: "$value" in n ? n.$value : n.value });
    return out;
  }
  for (const [key, child] of Object.entries(n)) if (!key.startsWith("$")) collect(child, [...path, key], out);
  return out;
}

/** A token value as CSS: dimensions `{ value, unit }` join, arrays become lists, other objects stay JSON. */
function cssValue(value: unknown): string {
  if (isAlias(value)) return `var(${varName(value.slice(1, -1).split("."))})`;
  if (Array.isArray(value)) return value.map(cssValue).join(", ");
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    if ("value" in v && "unit" in v) return `${v.value}${v.unit}`;
    return JSON.stringify(value);
  }
  return String(value);
}

function resolve(value: unknown, byPath: Map<string, unknown>, depth = 0): unknown {
  if (!isAlias(value) || depth > 10) return value;
  const target = byPath.get(value.slice(1, -1));
  return target === undefined ? value : resolve(target, byPath, depth + 1);
}

export type ConvertResult = { ok: true; output: string; count: number } | { ok: false; error: "json" | "empty" };

/**
 * Converts design tokens to CSS variables, a Tailwind CSS v4 `@theme`, flat JSON or TypeScript constants. Aliases such
 * as `{blue.600}` stay references in CSS (`var(--blue-600)`) and are resolved to values in JSON and TypeScript.
 */
export function convertTokens(input: string, to: Output): ConvertResult {
  let tree: unknown;
  try {
    tree = JSON.parse(input);
  } catch {
    return { ok: false, error: "json" };
  }
  const tokens = collect(tree);
  if (tokens.length === 0) return { ok: false, error: "empty" };
  const byPath = new Map(tokens.map((t) => [t.path.join("."), t.value]));
  const resolved = (t: Token) => {
    const v = resolve(t.value, byPath);
    return typeof v === "string" || typeof v === "number" ? v : cssValue(v);
  };
  let output: string;
  if (to === "css" || to === "tailwind") {
    const body = tokens.map((t) => `  ${varName(t.path)}: ${cssValue(t.value)};`).join("\n");
    output = `${to === "css" ? ":root" : "@theme"} {\n${body}\n}`;
  } else if (to === "json") {
    output = JSON.stringify(Object.fromEntries(tokens.map((t) => [t.path.join("-"), resolved(t)])), null, 2);
  } else {
    const entries = tokens.map((t) => `  ${JSON.stringify(t.path.join("-"))}: ${JSON.stringify(resolved(t))},`).join("\n");
    output = `export const tokens = {\n${entries}\n} as const;`;
  }
  return { ok: true, output, count: tokens.length };
}
