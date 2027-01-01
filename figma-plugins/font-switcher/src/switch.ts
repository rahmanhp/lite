/** Switches one or more font families to another: text, local text styles and the local variables that hold the family. */
import { DIRECT, included, LIBRARY, STYLE, VARIABLE, type Family, type Frame, type Include, type Result, type Scope, type TextRow, type UsedFont } from "./types";
import { each, findTexts, inInstance, job, listed, load, MAX_LISTED, messageOf, progress, saveVersion, Stopped, textNode } from "./work";

type Piece = { start: number; end: number; font: FontName; styleId: string; variable: string | undefined; text: string };

/** The pieces of a text with one font each. An empty text has one piece without length. */
function pieces(node: TextNode): Piece[] {
  if (!node.characters.length) {
    if (node.fontName === figma.mixed) return [];
    const styleId = node.textStyleId === figma.mixed ? "" : node.textStyleId;
    return [{ start: 0, end: 0, font: node.fontName, styleId, variable: node.boundVariables?.fontFamily?.[0]?.id, text: "" }];
  }
  return node
    .getStyledTextSegments(["fontName", "textStyleId", "boundVariables"])
    .map((s) => ({ start: s.start, end: s.end, font: s.fontName, styleId: s.textStyleId, variable: s.boundVariables?.fontFamily?.id, text: s.characters }));
}

/** Looks up styles and variables, each one once. */
class Sources {
  private styles = new Map<string, Promise<TextStyle | null>>();
  private variables = new Map<string, Promise<Variable | null>>();
  private holders = new Map<string, Promise<string[]>>();

  style(id: string) {
    let found = this.styles.get(id);
    if (!found)
      this.styles.set(id, (found = figma.getStyleByIdAsync(id).then((s) => (s && s.type === "TEXT" ? s : null), () => null)));
    return found;
  }
  private variable(id: string) {
    let found = this.variables.get(id);
    if (!found) this.variables.set(id, (found = figma.variables.getVariableByIdAsync(id).catch(() => null)));
    return found;
  }
  /** The local variables that hold the family's name, following variables that point to others. */
  holding(id: string, family: string) {
    const key = `${id}\n${family}`;
    let found = this.holders.get(key);
    if (!found) this.holders.set(key, (found = this.trace(id, family, new Set())));
    return found;
  }
  private async trace(id: string, family: string, seen: Set<string>): Promise<string[]> {
    if (seen.has(id)) return [];
    seen.add(id);
    const variable = await this.variable(id);
    if (!variable) return [];
    const ids: string[] = [];
    for (const value of Object.values(variable.valuesByMode)) {
      if (value === family && !variable.remote) ids.push(variable.id);
      else if (value && typeof value === "object" && "type" in value && value.type === "VARIABLE_ALIAS") ids.push(...(await this.trace(value.id, family, seen)));
    }
    return [...new Set(ids)];
  }
  /** What decides the font of this piece, and the variables behind it. */
  async source(piece: Piece): Promise<{ kind: number; variables: string[] }> {
    const { family } = piece.font;
    const style = piece.styleId ? await this.style(piece.styleId) : null;
    // A style whose own font is another one doesn't decide this piece.
    if (piece.styleId && (!style || style.fontName.family === family)) {
      if (!style || style.remote) return { kind: LIBRARY, variables: [] };
      const bound = style.boundVariables?.fontFamily?.id;
      if (!bound) return { kind: STYLE, variables: [] };
      const variables = await this.holding(bound, family);
      return { kind: variables.length ? VARIABLE : LIBRARY, variables };
    }
    if (!piece.variable) return { kind: DIRECT, variables: [] };
    const variables = await this.holding(piece.variable, family);
    return { kind: variables.length ? VARIABLE : LIBRARY, variables };
  }
}

type Entry = Omit<UsedFont, "styles" | "textStyles" | "variables" | "available"> & {
  ids: string[];
  styles: Map<string, number>;
  textStyles: Set<string>;
  variables: Set<string>;
};
let found = new Map<string, Entry>();
let families: Family[] = [];

/** As much of a text as the list shows and searches. */
const MAX_TEXT = 200;
/** Texts sent to the window in one message. */
const PART = 4000;
let frames: Frame[] = [];
let list: TextRow[] = [];
let scan = 0;

/** Sends the texts after the fonts, in parts: the fonts show at once, however many texts there are. */
export async function sendTexts(send: (data: { scan: number; frames: Frame[]; texts: TextRow[]; done: boolean }) => void) {
  const mine = scan;
  for (let i = 0; i === 0 || i < list.length; i += PART) {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    if (mine !== scan) return;
    send({ scan: mine, frames: i ? [] : frames, texts: list.slice(i, i + PART), done: i + PART >= list.length });
  }
}

/** Finds the fonts used in the scope and what each one depends on. Changes nothing. */
export async function findFonts(scope: Scope, pageIds: readonly string[]) {
  const sources = new Sources();
  const entries = new Map<string, Entry>();
  const entry = (family: string) => {
    let e = entries.get(family);
    if (!e) entries.set(family, (e = { family, texts: {}, instances: 0, ids: [], styles: new Map(), textStyles: new Set(), variables: new Set() }));
    return e;
  };
  await progress("Reading the fonts of this computer…");
  const fonts = new Map<string, string[]>();
  for (const { fontName } of await figma.listAvailableFontsAsync()) {
    const styles = fonts.get(fontName.family);
    if (styles) styles.push(fontName.style);
    else fonts.set(fontName.family, [fontName.style]);
  }

  const { texts, frames: places } = await findTexts(scope, pageIds);
  const items: TextRow[] = [];
  const done = await each(texts, "Reading text…", async ({ node, frame }) => {
    if (node.removed) return;
    const kinds = new Map<string, { bits: number; styles: Set<string> }>();
    const item: TextRow = { id: node.id, frame, text: "", inside: inInstance(node), uses: [] };
    for (const piece of pieces(node)) {
      const { family, style } = piece.font;
      const { kind, variables } = await sources.source(piece);
      if (item.text.length < MAX_TEXT) item.text = (item.text + piece.text.slice(0, MAX_TEXT)).slice(0, MAX_TEXT);
      if (!item.uses.some((u) => u.family === family && u.style === style && u.kind === kind)) item.uses.push({ family, style, kind });
      let k = kinds.get(family);
      if (!k) kinds.set(family, (k = { bits: 0, styles: new Set() }));
      k.bits |= kind;
      k.styles.add(style);
      const e = entry(family);
      if (kind === STYLE) e.textStyles.add(piece.styleId);
      for (const id of variables) e.variables.add(id);
    }
    item.text = item.text.replace(/\s+/g, " ").trim();
    items.push(item);
    for (const [family, { bits, styles }] of kinds) {
      const e = entry(family);
      e.ids.push(node.id);
      if (inInstance(node)) e.instances++;
      else e.texts[bits] = (e.texts[bits] ?? 0) + 1;
      for (const s of styles) e.styles.set(s, (e.styles.get(s) ?? 0) + 1);
    }
  });
  if (!done) throw new Stopped();

  // With every page ticked, the text styles nothing uses count too. Otherwise only those of the checked text do.
  const whole = scope === "pages" && figma.root.children.every((p) => p.isPageDivider || pageIds.includes(p.id));
  for (const style of await figma.getLocalTextStylesAsync()) {
    const { family } = style.fontName;
    const bound = style.boundVariables?.fontFamily?.id;
    const variables = bound ? await sources.holding(bound, family) : [];
    if (!whole && !entries.get(family)?.textStyles.has(style.id) && !variables.some((id) => entries.get(family)?.variables.has(id))) continue;
    const e = entry(family);
    if (!bound) e.textStyles.add(style.id);
    for (const id of variables) e.variables.add(id);
    if (!e.styles.has(style.fontName.style)) e.styles.set(style.fontName.style, 0);
  }

  found = entries;
  [list, frames] = [items, places];
  scan++;
  families = [...fonts].map(([family, styles]) => ({ family, styles })).sort((a, b) => a.family.localeCompare(b.family));
  const used: UsedFont[] = [...entries.values()]
    // A font this computer doesn't have comes first: that is the one to replace.
    .sort((a, b) => Number(fonts.has(a.family)) - Number(fonts.has(b.family)) || b.ids.length - a.ids.length || a.family.localeCompare(b.family))
    .map((e) => ({
      family: e.family,
      available: fonts.has(e.family),
      texts: e.texts,
      instances: e.instances,
      styles: [...e.styles].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      textStyles: e.textStyles.size,
      variables: [...e.variables],
    }));
  return { used, families, checked: texts.length, scan };
}

/** Sets a font. Figma can ask for one more font, such as the old one of a mixed text: it is loaded and tried again. */
async function withFonts(change: () => void) {
  for (let tries = 0; ; tries++) {
    try {
      return change();
    } catch (e) {
      const name = messageOf(e).match(/unloaded font "(.+?)"/)?.[1];
      const family = name && families.find((f) => name.startsWith(`${f.family} `) && f.styles.includes(name.slice(f.family.length + 1)));
      if (!name || !family || tries === 8) throw e;
      if (await load({ family: family.family, style: name.slice(family.family.length + 1) })) throw e;
    }
  }
}

/** With `only`, just these texts change, and of them only the styles in `styles`. */
export async function switchFont(from: string[], to: string, styles: Record<string, string>, include: Include, only: string[] | null): Promise<Result> {
  // Text that has the new font already stays as it is.
  const old = new Set(from.filter((family) => family !== to));
  const entries = [...old].map((family) => found.get(family)!);
  const target = families.find((f) => f.family === to);
  if (!entries.length || entries.includes(undefined!) || !target) throw new Error("This font is no longer in the list. Go back and check again.");
  const ids = [...new Set(entries.flatMap((e) => e.ids))];
  const textStyles = entries.flatMap((e) => [...e.textStyles]);
  const variables = new Set(entries.flatMap((e) => [...e.variables]));
  const wanted = (style: string): FontName => ({ family: to, style: styles[style] });
  for (const style of only ? Object.keys(styles) : entries.flatMap((e) => [...e.styles.keys()])) if (!target.styles.includes(styles[style])) throw new Error(`Pick a ${to} style for ${style}.`);

  await progress(`Loading ${to}…`);
  // A variable picks the style by itself before it is set here, so then every style has to be ready.
  const needed = include.variables && variables.size ? target.styles : [...new Set(Object.values(styles))].filter((s) => target.styles.includes(s));
  const missing = (await Promise.all(needed.map((style) => load({ family: to, style })))).filter(Boolean);
  if (missing.length) throw new Error(`Figma can’t load ${missing[0]}. Nothing was changed.`);
  // The old fonts are needed only where this computer has them.
  await Promise.all(entries.flatMap((e) => [...e.styles.keys()].map((style) => load({ family: e.family, style }))));

  const bits = included(include);
  const wants = (font: FontName) => old.has(font.family) && (!only || font.style in styles);
  const result: Result = {
    mode: "switch", changed: 0, textStyles: 0, variables: 0, followed: 0, instances: 0, left: 0, failed: 0, list: [], stopped: false, broken: false, saved: false,
  };
  const errors = new Map<string, string>();

  // Read again: the text may have been edited since the check. A variable changes the styles below, so this comes first.
  type Plan = { id: string; pieces: { start: number; end: number; style: string; kind: number; styled: boolean }[] };
  const plan: Plan[] = [];
  const inside: string[] = [];
  const before = new Sources();
  const ready = await each(only ?? ids, "Reading text…", async (id) => {
    const node = await textNode(id);
    if (!node) return;
    if (inInstance(node)) return void inside.push(id);
    const mine: Plan["pieces"] = [];
    for (const p of pieces(node))
      if (wants(p.font)) mine.push({ start: p.start, end: p.end, style: p.font.style, kind: (await before.source(p)).kind, styled: !!p.styleId });
    plan.push({ id, pieces: mine });
  });
  if (!ready) throw new Stopped();
  const boundStyles: { style: TextStyle; name: string }[] = [];
  for (const style of await figma.getLocalTextStylesAsync()) {
    const bound = style.boundVariables?.fontFamily?.id;
    if (bound && old.has(style.fontName.family) && (await before.holding(bound, style.fontName.family)).some((id) => variables.has(id)))
      boundStyles.push({ style, name: style.fontName.style });
  }
  result.saved = await saveVersion();

  if (include.variables) {
    await progress("Switching variables…");
    for (const id of variables) {
      if (job.stop) break;
      const variable = await figma.variables.getVariableByIdAsync(id);
      if (!variable) continue;
      for (const [mode, value] of Object.entries(variable.valuesByMode)) if (typeof value === "string" && old.has(value)) await withFonts(() => variable.setValueForMode(mode, to));
      result.variables++;
    }
    // Figma picked the closest style; where another one was chosen, set that. The variable stays connected.
    for (const { style, name } of boundStyles)
      if (!job.stop && styles[name] && style.fontName.family === to && style.fontName.style !== styles[name]) await withFonts(() => void (style.fontName = wanted(name)));
  }
  if (include.styles) {
    await progress("Switching text styles…");
    for (const id of textStyles) {
      if (job.stop) break;
      const style = await figma.getStyleByIdAsync(id);
      if (!style || style.type !== "TEXT" || !old.has(style.fontName.family) || !styles[style.fontName.style]) continue;
      await withFonts(() => void (style.fontName = wanted(style.fontName.style)));
      result.textStyles++;
    }
  }

  const set = async (node: TextNode, start: number, end: number, style: string) => {
    if (!styles[style]) throw new Error(`${style} was added after the check`);
    await withFonts(() => {
      // A font of another family lets go of the text style and the variable by itself.
      if (start === end) node.fontName = wanted(style);
      else node.setRangeFontName(start, end, wanted(style));
    });
  };
  await each(plan, "Switching text…", async ({ id, pieces: mine }) => {
    const node = await textNode(id);
    if (!node) return;
    try {
      for (const p of mine) {
        if (!(p.kind & bits) || (p.kind === STYLE && !include.unlink)) continue;
        if (p.kind === VARIABLE && !include.unlink) {
          // Text in a text style got its weight from the style above.
          const now = p.styled ? null : p.start === p.end ? node.fontName : node.getRangeFontName(p.start, p.end);
          if (now && now !== figma.mixed && now.family === to && now.style !== styles[p.style]) await set(node, p.start, p.end, p.style);
        } else await set(node, p.start, p.end, p.style);
      }
    } catch (e) {
      errors.set(id, messageOf(e));
    }
  });
  // Instances last: by now most of their text has followed its component.
  const after = new Sources();
  if (include.instances)
    await each(inside, "Switching text in instances…", async (id) => {
      const node = await textNode(id);
      if (!node) return;
      try {
        for (const p of pieces(node)) {
          if (!wants(p.font)) continue;
          const { kind } = await after.source(p);
          // A library component almost always brings its own library styles, so these change with the instance.
          if (kind & bits || (!only && kind === LIBRARY)) await set(node, p.start, p.end, p.font.style);
        }
      } catch (e) {
        errors.set(id, messageOf(e));
      }
    });
  result.stopped = job.stop;
  job.stop = false;

  // The numbers come from the file itself, not from what was meant to happen.
  const last = new Sources();
  await each([...plan.map((p) => p.id), ...inside], "Checking the result…", async (id) => {
    const node = await textNode(id);
    if (!node) return;
    const rest = pieces(node).filter((p) => wants(p.font));
    if (!rest.length) return void result.changed++;
    let waiting = 0;
    for (const p of rest) waiting |= (await last.source(p)).kind;
    const error = errors.get(id);
    let why = error ?? `Still uses ${rest[0].font.family}`;
    if (!error && inInstance(node) && !include.instances) {
      result.instances++;
      why = "Inside an instance, so it was left alone";
    } else if (!error && !(waiting & bits)) {
      result.left++;
      why = waiting & LIBRARY ? "Uses a library style or variable" : "Uses a text style or variable you left alone";
    } else if (result.stopped && !error) return;
    else result.failed++;
    if (result.list.length < MAX_LISTED) result.list.push(listed(node, why));
  });
  figma.commitUndo();
  return result;
}
