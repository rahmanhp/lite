/** What a rule can use for one layer. */
export type LayerInfo = { name: string; parent: string; component: string; variant: string; state: string; index: number };

export const TOKENS = ["component", "variant", "state", "name", "parent", "index"] as const;

/**
 * Applies a rule such as `{component}/{variant}/{state}` to a layer. A token with no value is left out with the
 * separator before it, so names never get `//` or a trailing `/`; `missing` lists those tokens.
 */
export function applyRule(rule: string, layer: LayerInfo) {
  const missing: string[] = [];
  const name = rule
    .replace(/\{(\w+)\}/g, (match, token: string) => {
      if (!(TOKENS as readonly string[]).includes(token)) return match;
      const value = String(layer[token as keyof LayerInfo] ?? "").trim();
      if (!value) missing.push(token);
      return value;
    })
    .replace(/(\s*[/,·]\s*)(?:[/,·]\s*)+/g, "$1")
    .replace(/^[\s/,·]+|[\s/,·]+$/g, "");
  return { name, missing };
}
