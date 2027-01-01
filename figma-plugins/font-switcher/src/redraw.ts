/**
 * Redraws text that has the right font but still shows the letters of another one. Figma keeps the drawn shape of a
 * text until it is edited, so a text that was changed where its font was missing stays wrong on every computer.
 */
import { asDrawn } from "./samples";
import type { RedrawFound, Result, Scope } from "./types";
import { each, findTexts, inInstance, job, listed, load, MAX_LISTED, messageOf, saveVersion, Stopped, textNode } from "./work";

/** Fonts every Figma has. One the text doesn't use is the way out and back that makes Figma draw a copy again. */
const NEUTRAL: FontName[] = [
  { family: "Inter", style: "Regular" },
  { family: "Roboto", style: "Regular" },
  { family: "Roboto Mono", style: "Regular" },
  { family: "Lora", style: "Regular" },
];
const FIELDS = ["fontName", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "textCase", "textDecoration", "textStyleId", "boundVariables"] as const;

const numbers = (node: TextNode) => (node.fillGeometry.map((g) => g.data).join(" ").match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
const same = (a: number[], b: number[]) => a.length === b.length && a.every((value, i) => Math.abs(value - b[i]) < 0.02);

/** Everything a redraw must leave as it was, as text. */
function look(node: TextNode) {
  const plain = (v: unknown): unknown =>
    v && typeof v === "object"
      ? Array.isArray(v)
        ? v.map(plain)
        : Object.entries(v)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([k, x]) => [k, plain(x)])
      : v;
  return JSON.stringify(node.getStyledTextSegments([...FIELDS]).map((s) => [s.start, s.end, FIELDS.map((f) => plain(s[f]))]));
}

/** How the text looks with the fonts of this computer: a loose copy goes to another font and back. */
async function expected(node: TextNode, fonts: FontName[]) {
  const neutral = NEUTRAL.find((n) => !fonts.some((f) => f.family === n.family));
  if (!neutral || (await load(neutral))) return null;
  const copy = node.clone();
  try {
    const parts = copy.getStyledTextSegments(["fontName"]);
    await copy.setTextStyleIdAsync("");
    copy.setBoundVariable("fontFamily", null);
    copy.setRangeFontName(0, copy.characters.length, neutral);
    numbers(copy); // draws it in the other font
    for (const p of parts) copy.setRangeFontName(p.start, p.end, p.fontName);
    return numbers(copy);
  } finally {
    copy.remove();
  }
}

/** Types one space at the end and removes it, the same as editing the text by hand. */
function retype(node: TextNode) {
  const end = node.characters.length;
  node.insertCharacters(end, " ", "BEFORE");
  try {
    numbers(node); // draws it while the space is there
  } finally {
    node.deleteCharacters(end, end + 1);
  }
}

/** Whether the words of a text in an instance are its own. Then it doesn't follow the component. */
function hasOwnText(node: TextNode) {
  for (let p: BaseNode | null = node.parent; p && p.type !== "PAGE"; p = p.parent)
    if (p.type === "INSTANCE" && p.overrides.some((o) => o.id === node.id && o.overriddenFields.includes("characters"))) return true;
  return false;
}

type Check = "right" | "stale" | "unsure" | { missing: string[] };
async function check(node: TextNode, fonts: FontName[]): Promise<Check> {
  const missing = (await Promise.all(fonts.map(load))).filter((f) => f !== null);
  if (missing.length) return { missing };
  let target: number[] | null = null;
  try {
    target = await expected(node, fonts);
  } catch {
    target = null;
  }
  if (!target?.length) return "unsure";
  return same(numbers(node), target) ? "right" : "stale";
}
const fontsOf = (node: TextNode) => node.getRangeAllFontNames(0, node.characters.length);

let stale: { id: string; families: string[]; follows: boolean }[] = [];

export async function findStale(scope: Scope, pageIds: readonly string[]): Promise<RedrawFound> {
  const { texts } = await findTexts(scope, pageIds);
  const fonts = new Map<string, { style: string; texts: number; instances: number }>();
  const result: RedrawFound = { checked: 0, fonts: [], sample: null, unsure: 0, missing: { texts: 0, fonts: [] } };
  const missing = new Set<string>();
  const list: typeof stale = [];
  const done = await each(texts, "Checking how text is drawn…", async ({ node }) => {
    if (node.removed || !node.characters.length) return;
    result.checked++;
    const used = fontsOf(node);
    const state = await check(node, used);
    if (state === "right") return;
    if (state === "unsure") return void result.unsure++;
    if (state !== "stale") {
      result.missing.texts++;
      for (const f of state.missing) missing.add(f);
      return;
    }
    const names = [...new Set(used.map((f) => f.family))];
    if (!result.sample) {
      const now = asDrawn(node);
      if (now) result.sample = { text: node.characters, font: used[0], now };
    }
    const follows = inInstance(node) && !hasOwnText(node);
    list.push({ id: node.id, families: names, follows });
    for (const name of names) {
      const count = fonts.get(name) ?? { style: used.find((f) => f.family === name)!.style, texts: 0, instances: 0 };
      count[follows ? "instances" : "texts"]++;
      fonts.set(name, count);
    }
  });
  if (!done) throw new Stopped();
  stale = list;
  result.fonts = [...fonts].map(([family, n]) => ({ family, ...n })).sort((a, b) => b.texts + b.instances - a.texts - a.instances);
  result.missing.fonts = [...missing].sort();
  return result;
}

export async function redraw(families: string[], instances: boolean): Promise<Result> {
  const result: Result = {
    mode: "redraw", changed: 0, textStyles: 0, variables: 0, followed: 0, instances: 0, left: 0, failed: 0, list: [], stopped: false, broken: false, saved: false,
  };
  const note = (node: TextNode, why: string) => {
    if (result.list.length < MAX_LISTED) result.list.push(listed(node, why));
  };
  // Components first: the text in their instances mostly follows.
  const mine = stale.filter((s) => s.families.some((f) => families.includes(f)));
  const order = [...mine.filter((s) => !s.id.startsWith("I")), ...mine.filter((s) => s.id.startsWith("I"))];
  result.saved = await saveVersion();
  await each(order, "Redrawing text…", async ({ id, follows }) => {
    const node = await textNode(id);
    if (!node || !node.characters.length) return;
    try {
      const fonts = fontsOf(node);
      const state = await check(node, fonts);
      if (state === "right") return void result.followed++;
      if (typeof state === "object") {
        result.failed++;
        return note(node, `Not on this computer: ${state.missing.join(", ")}`);
      }
      if (follows && !instances) {
        result.instances++;
        return note(node, "Inside an instance: its component is not redrawn yet");
      }
      const [text, style, before] = [node.characters, look(node), numbers(node)];
      retype(node);
      if (node.characters !== text || look(node) !== style) {
        result.failed++;
        result.broken = true;
        job.stop = true;
        return note(node, "Its style changed, so the plugin stopped here");
      }
      if ((await check(node, fonts)) === "right" || !same(numbers(node), before)) result.changed++;
      else {
        result.failed++;
        note(node, "Still shows the same letters");
      }
    } catch (e) {
      result.failed++;
      note(node, messageOf(e));
    }
  });
  result.stopped = job.stop && !result.broken;
  figma.commitUndo();
  return result;
}
