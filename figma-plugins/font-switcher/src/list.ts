/** The texts of the picked fonts as page > frame > text: what a search and the weights leave, and what is ticked. */
import type { Frame, TextRow, UsedFont } from "./types";

export type FrameGroup = { key: string; name: string; texts: TextRow[] };
export type PageGroup = { key: string; name: string; frames: FrameGroup[]; texts: TextRow[] };
export const NO_FRAME = "Not in a frame";

/** Whether the words are in the text itself or in the name of its frame. */
export function matches(row: TextRow, frames: readonly Frame[], query: string) {
  const q = query.trim().toLowerCase();
  return !q || row.text.toLowerCase().includes(q) || (frames[row.frame]?.name ?? "").toLowerCase().includes(q);
}

/** The texts with one of these fonts, in one of the weights (none picked means all), that match the search. */
export function pick(rows: readonly TextRow[], frames: readonly Frame[], families: ReadonlySet<string>, weights: ReadonlySet<string>, query: string) {
  return rows.filter((r) => r.uses.some((u) => families.has(u.family) && (!weights.size || weights.has(u.style))) && matches(r, frames, query));
}

/** Several fonts counted as one. A text with two of them counts once, so this comes from the texts themselves. */
export type Source = Omit<UsedFont, "family" | "available"> & { families: Set<string> };
export function combine(fonts: readonly UsedFont[], rows: readonly TextRow[]): Source {
  const families = new Set(fonts.map((f) => f.family));
  const styles = new Map(fonts.flatMap((f) => f.styles.map((s) => [s.name, 0] as const)));
  const texts: Record<number, number> = {};
  let instances = 0;
  for (const row of rows) {
    const mine = row.uses.filter((u) => families.has(u.family));
    if (!mine.length) continue;
    const bits = mine.reduce((n, u) => n | u.kind, 0);
    if (row.inside) instances++;
    else texts[bits] = (texts[bits] ?? 0) + 1;
    for (const style of new Set(mine.map((u) => u.style))) styles.set(style, (styles.get(style) ?? 0) + 1);
  }
  return {
    families,
    texts,
    instances,
    styles: [...styles].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    textStyles: fonts.reduce((n, f) => n + f.textStyles, 0),
    variables: [...new Set(fonts.flatMap((f) => f.variables))],
  };
}

/** Groups texts by page and frame, in the order they come. */
export function group(rows: readonly TextRow[], frames: readonly Frame[]) {
  const pages = new Map<string, PageGroup>();
  const byFrame = new Map<number, FrameGroup>();
  for (const row of rows) {
    const { name, page, pageId } = frames[row.frame] ?? { name: "", page: "", pageId: "" };
    let p = pages.get(pageId);
    if (!p) pages.set(pageId, (p = { key: `p${pages.size}`, name: page, frames: [], texts: [] }));
    let f = byFrame.get(row.frame);
    if (!f) {
      byFrame.set(row.frame, (f = { key: `f${row.frame}`, name: name || NO_FRAME, texts: [] }));
      p.frames.push(f);
    }
    f.texts.push(row);
    p.texts.push(row);
  }
  return [...pages.values()];
}
