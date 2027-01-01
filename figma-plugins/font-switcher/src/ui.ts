import { selectMenu } from "../../shared/select";
import { $, esc, fmt, note, onMessage, rows, segmented, send, type Row, type Tone } from "../../shared/ui";
import { fontPicker } from "./font-picker";
import { byCloseness, matchStyle } from "./styles";
import { combine, group, matches, pick, type PageGroup, type Source } from "./list";
import {
  DIRECT, included, LIBRARY, STYLE, VARIABLE,
  type Family, type Frame, type Include, type Mode, type Page, type RedrawFound, type Result, type Sample, type Scope, type Shape, type TextRow, type UsedFont,
} from "./types";

type State = "start" | "fonts" | "texts" | "switch" | "redraw" | "loading" | "empty" | "result";
type Msg =
  | { type: "pages"; pages: Page[] }
  | { type: "selection"; count: number; font?: string }
  | { type: "progress"; title: string; done: number; of: number }
  | { type: "fonts"; used: UsedFont[]; families: Family[]; checked: number; scan: number }
  | { type: "texts"; scan: number; frames: Frame[]; texts: TextRow[]; done: boolean }
  | { type: "sample"; scan: number; family: string; shape: Shape | null }
  | { type: "preview"; ask: number; from: Shape | null; to: Shape | null }
  | { type: "stale"; found: RedrawFound; after: Shape | null }
  | { type: "result"; result: Result }
  | { type: "stopped" }
  | { type: "error"; message?: string };

const plural = (n: number, word: string) => `${fmt(n)} ${word}${n === 1 ? "" : "s"}`;
const go = $<HTMLButtonElement>("go");
const CHEVRON = $("to").parentElement!.querySelector("svg")!.outerHTML;
const NEXT = CHEVRON.replace("<svg", '<svg class="next"');
const FRAME =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3v18M17 3v18M3 7h18M3 17h18"/></svg>';
/** Letters that Figma drew. */
const glyphs = (s: Shape, scale = 1) =>
  `<svg viewBox="0 0 ${s.width} ${s.height}" width="${s.width * scale}" height="${s.height * scale}" fill="currentColor" aria-hidden="true"><g${s.scale ? ` transform="scale(${s.scale})"` : ""}>${s.paths.map((p) => `<path d="${esc(p.d)}"${p.evenodd ? ' fill-rule="evenodd"' : ""}/>`).join("")}</g></svg>`;
const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = {
  page: icon("M6 3h8l5 5v13H6zM14 3v5h5"),
  pages: icon("M9 3h6l4 4v10H9zM5 8v13h10"),
  layers: icon("M12 3 3 8l9 5 9-5zM3 13l9 5 9-5"),
  check: icon("m5 12 5 5 9-10"),
  search: icon("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 4 4"),
  info: icon("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 8v5m0-8.5v.1"),
  warn: icon("M12 4 2.5 20h19zM12 10v4m0 3v.1"),
};
type Fact = string | { warn: string } | false | 0;
const factRows = (list: Fact[]) =>
  (list.filter((f) => !!f) as Exclude<Fact, false | 0>[]).map((f) => (typeof f === "string" ? `<li>${ICON.info}<span>${esc(f)}</span></li>` : `<li class="warn">${ICON.warn}<span>${esc(f.warn)}</span></li>`)).join("");
const facts = (id: string, list: Fact[]) => {
  $(id).innerHTML = factRows(list);
  $(id).hidden = !$(id).innerHTML;
};
const PICK = "Pick a style";
const names = (all: string[], max = 3) => `${all.slice(0, max).join(", ")}${all.length > max ? ` and ${fmt(all.length - max)} more` : ""}`;
/** Fonts that draw icons: with another font their text turns into words. */
const ICONS = /\b(icons?|symbols?|glyphs?|awesome|emoji)\b/i;

let state: State = "start";
/** Where a failure goes back to. */
let origin: State = "start";

function show(next: State) {
  state = next;
  for (const id of ["start", "fonts", "texts", "switch", "redraw", "loading", "empty", "result"]) $(id).hidden = id !== next;
  $("back").hidden = next === "start" || next === "loading" || next === "result";
  $("stop").hidden = next !== "loading";
  $<HTMLButtonElement>("stop").disabled = false;
  go.hidden = next === "loading" || next === "empty";
  $("notes").innerHTML = "";
  document.querySelector("main")!.scrollTop = 0;
  update();
}

// Start: what to do and where

const mode = segmented($("mode"), () => update()) as () => Mode;
const scope = segmented($("scope"), () => update()) as () => Scope;
let pages: Page[] = [];
let selected = 0;
/** Pages without a tick, so a new page starts with one. */
const unticked = new Set<string>();
const ticked = () => pages.filter((p) => !unticked.has(p.id)).map((p) => p.id);

function updateStart() {
  $("pages").hidden = scope() !== "pages";
  $("place").hidden = scope() === "pages";
  const inPage = scope() === "page";
  $("place-icon").innerHTML = inPage ? ICON.page : ICON.layers;
  $("place-name").textContent = inPage ? (pages.find((p) => p.current)?.name ?? "This page") : selected ? plural(selected, "layer") : "Nothing selected";
  $("place-text").textContent = inPage ? "Every text on the open page" : selected ? "With everything inside" : "Select one or more layers on the canvas";
  const n = ticked().length;
  $("page-count").textContent = `${fmt(n)} of ${plural(pages.length, "page")}`;
  $("toggle").textContent = n === pages.length ? "Select none" : "Select all";
  // Looking in the selection already starts from it.
  $("same").hidden = mode() !== "switch" || scope() === "selection" || !selectedFont;
  $("same-title").textContent = `Find text in ${selectedFont}`;
  go.textContent = "Check text";
  go.disabled = (scope() === "pages" && !n) || (scope() === "selection" && !selected);
}
function drawPages() {
  $("page-list").innerHTML = rows(
    pages.map((p) => ({ id: p.id, title: p.name, checked: !unticked.has(p.id), chip: p.current ? { text: "Open", tone: "neutral" as const } : undefined })),
    { checkable: true },
  );
}
$("page-list").addEventListener("change", (e) => {
  const box = e.target as HTMLInputElement;
  if (box.checked) unticked.delete(box.value);
  else unticked.add(box.value);
  update();
});
$("toggle").addEventListener("click", () => {
  const all = ticked().length === pages.length;
  unticked.clear();
  if (all) for (const p of pages) unticked.add(p.id);
  drawPages();
  update();
});

// Fonts: what the check found

let used: UsedFont[] = [];
let families: Family[] = [];
let scan = 0;
let places: Frame[] = [];
/** The texts arrive in parts, right after the fonts. */
let texts: TextRow[] = [];
let complete = false;
/** The fonts to open once their texts are here. */
let waiting: { families: string[]; query: string } | null = null;
/** The font of the selected text, and whether the check starts from it. */
let selectedFont = "";
let startFrom = "";
/** The fonts that are open, counted as one. */
let current: Source | null = null;
/** The fonts with a tick. */
const tickedFonts = new Set<string>();
let shownFonts: UsedFont[] = [];
/** "Aa" per font, as they come in. Null: it can't be drawn here. */
const samples = new Map<string, Shape | null>();
const tile = (f: { family: string; available: boolean }) => {
  const shape = f.available ? samples.get(f.family) : null;
  return `<span class="tile${shape === null ? " none" : ""}" aria-hidden="true">${shape ? glyphs(shape) : shape === null ? "?" : ""}</span>`;
};

function drawFonts() {
  const query = $<HTMLInputElement>("find").value.trim();
  const q = query.toLowerCase();
  const hits = new Map<string, number>();
  if (q) for (const t of texts) if (matches(t, places, q)) for (const family of new Set(t.uses.map((u) => u.family))) hits.set(family, (hits.get(family) ?? 0) + 1);
  shownFonts = used.filter((f) => !q || f.family.toLowerCase().includes(q) || hits.has(f.family));
  $("font-total").textContent = `${plural(used.length, "font")} found`;
  $("font-text").textContent = "Tick the ones to replace, or click one to see its texts";
  $("font-list").innerHTML = shownFonts
    .map((f) => {
      const byName = !q || f.family.toLowerCase().includes(q);
      const found = byName ? sizeOf(f) : hits.get(f.family)!;
      const sub = byName ? (found ? `${plural(found, "text")}, ${plural(f.styles.length, "weight")}` : "Only in text styles") : `${plural(found, "text")} with “${query}”`;
      return (
        `<li><div class="line"><input type="checkbox" value="${esc(f.family)}" aria-label="${esc(f.family)}"${tickedFonts.has(f.family) ? " checked" : ""} />` +
        `<button type="button" data-id="${esc(f.family)}">${tile(f)}<span class="name">${esc(f.family)}<small>${esc(sub)}</small></span>${f.available ? "" : '<span class="chip warning">Not installed</span>'}${NEXT}</button></div></li>`
      );
    })
    .join("");
  $("font-list").hidden = !shownFonts.length;
  $("no-font").hidden = !!shownFonts.length;
  update();
}
function updateFonts() {
  const n = tickedFonts.size;
  $("font-picked").textContent = `${fmt(n)} of ${fmt(used.length)} ticked`;
  $("font-all").textContent = shownFonts.length && shownFonts.every((f) => tickedFonts.has(f.family)) ? "Select none" : "Select all";
  $("font-all").hidden = !shownFonts.length;
  go.textContent = n ? `Continue with ${plural(n, "font")}` : "Continue";
  go.disabled = !n;
}
const sizeOf = (f: Pick<UsedFont, "texts" | "instances">) => Object.values(f.texts).reduce((n, x) => n + x, 0) + f.instances;
$("find").addEventListener("input", drawFonts);
$("font-list").addEventListener("click", (e) => {
  const family = (e.target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset.id;
  if (family) openFonts([family], wordsFor([family]));
});
$("font-list").addEventListener("change", (e) => {
  const box = e.target as HTMLInputElement;
  if (box.checked) tickedFonts.add(box.value);
  else tickedFonts.delete(box.value);
  update();
});
$("font-all").addEventListener("click", () => {
  const all = shownFonts.every((f) => tickedFonts.has(f.family));
  for (const f of shownFonts) if (all) tickedFonts.delete(f.family);
    else tickedFonts.add(f.family);
  for (const box of $("font-list").querySelectorAll("input")) box.checked = !all;
  update();
});
/** A search for a font itself is done once it is picked; one for words goes on in the texts. */
function wordsFor(fonts: string[]) {
  const query = $<HTMLInputElement>("find").value;
  return fonts.some((f) => f.toLowerCase().includes(query.trim().toLowerCase())) ? "" : query;
}

function openFonts(fonts: string[], query = "") {
  if (!complete) {
    waiting = { families: fonts, query };
    $("font-text").textContent = "Loading the texts…";
    return;
  }
  waiting = null;
  const same = current && current.families.size === fonts.length && fonts.every((f) => current!.families.has(f));
  if (!same) {
    off.clear();
    weightsOn.clear();
    to.clear();
    Object.assign(include, { styles: true, variables: true, library: false, instances: false });
    Object.assign(part, { unlink: true, instances: true });
  }
  current = combine(used.filter((f) => fonts.includes(f.family)), texts);
  $<HTMLInputElement>("search").value = query;
  // Fonts that are only in text styles have no texts to choose from.
  if (!sizeOf(current)) return showSwitch();
  show("texts");
  drawTexts();
}

// Texts: page > frame > text

/** Rows drawn at once in one frame or page; more come with a click. */
const MAX_LINES = 200;
/** With this many texts or fewer, everything is open. */
const OPEN_ALL = 40;
/** Texts without a tick. */
const off = new Set<string>();
/** The weights to keep; none means all. */
const weightsOn = new Set<string>();
const opened = new Map<string, boolean>();
const limits = new Map<string, number>();
let shownTexts: TextRow[] = [];
let tree: PageGroup[] = [];
const tickedTexts = () => shownTexts.filter((t) => !off.has(t.id));
const KIND: Record<number, string> = { [STYLE]: "text style", [VARIABLE]: "variable", [LIBRARY]: "library style" };

/** Reads the search and the weights again. What is open starts over, because other texts are shown. */
function drawTexts() {
  const f = current!;
  const query = $<HTMLInputElement>("search").value;
  shownTexts = pick(texts, places, f.families, weightsOn, query);
  tree = group(shownTexts, places);
  opened.clear();
  limits.clear();
  $("family").textContent = names([...f.families]);
  $("family-text").textContent = `${plural(sizeOf(f), "text")}. Tick what to switch, or click one to see it`;
  $("chips").hidden = f.styles.length < 2;
  $("chips").innerHTML = [`<button type="button" data-weight="" aria-pressed="${!weightsOn.size}">All</button>`]
    .concat(
      f.styles
        .filter((s) => s.count)
        .map((s) => `<button type="button" data-weight="${esc(s.name)}" aria-pressed="${weightsOn.has(s.name)}">${esc(s.name)} ${fmt(s.count)}</button>`),
    )
    .join("");
  drawTree();
}

const isOpen = (key: string) =>
  opened.get(key) ?? (shownTexts.length <= OPEN_ALL || (key[0] === "p" ? tree.length === 1 : tree.length === 1 && tree[0].frames.length === 1));
const limit = (key: string) => limits.get(key) ?? MAX_LINES;
const box = (key: string, label: string) => `<input type="checkbox" data-key="${esc(key)}" aria-label="${esc(label)}" />`;

function drawTree() {
  const html: string[] = [];
  const line = (level: string, key: string, name: string, count: number) =>
    html.push(
      `<li><div class="line ${level}">${box(key, name)}<button type="button" data-open="${key}" aria-expanded="${isOpen(key)}">${level === "frame" ? FRAME : ""}<span class="name">${esc(name)}</span><span class="count">${fmt(count)}</span>${CHEVRON}</button></div></li>`,
    );
  const more = (level: string, key: string, left: number) => {
    if (left > 0) html.push(`<li><div class="line ${level}"><button type="button" class="link" data-more="${key}">Show ${fmt(Math.min(left, MAX_LINES))} more of ${fmt(left)}</button></div></li>`);
  };
  for (const p of tree) {
    line("page", p.key, p.name, p.texts.length);
    if (!isOpen(p.key)) continue;
    for (const f of p.frames.slice(0, limit(p.key))) {
      line("frame", f.key, f.name, f.texts.length);
      if (!isOpen(f.key)) continue;
      for (const t of f.texts.slice(0, limit(f.key))) {
        const mine = t.uses.filter((u) => current!.families.has(u.family));
        const linked = mine.map((u) => KIND[u.kind]).find(Boolean);
        const sub = [[...new Set(mine.map((u) => (current!.families.size > 1 ? `${u.family} ${u.style}` : u.style)))].join(", "), t.inside && "in an instance", linked].filter(Boolean).join(" · ");
        const name = t.text || "(empty)";
        html.push(
          `<li><div class="line text-line">${box(t.id, name)}<button type="button" data-show="${esc(t.id)}"><span class="name">${esc(name)}<small>${esc(sub)}</small></span></button></div></li>`,
        );
      }
      more("text-line", f.key, f.texts.length - limit(f.key));
    }
    more("frame", p.key, p.frames.length - limit(p.key));
  }
  $("tree").innerHTML = html.join("");
  $("tree").hidden = !tree.length;
  $("no-text").hidden = !!tree.length;
  drawTicks();
}

/** The texts a checkbox stands for. */
function textsOf(key: string): readonly { id: string }[] {
  for (const p of tree) {
    if (p.key === key) return p.texts;
    const frame = p.frames.find((f) => f.key === key);
    if (frame) return frame.texts;
  }
  return [{ id: key }];
}
/** Sets the checkboxes without drawing the list again, so the focus stays where it is. */
function drawTicks() {
  const states = new Map<string, [number, number]>();
  for (const p of tree)
    for (const g of [p, ...p.frames]) states.set(g.key, [g.texts.reduce((n, t) => n + (off.has(t.id) ? 0 : 1), 0), g.texts.length]);
  for (const input of $("tree").querySelectorAll<HTMLInputElement>("input")) {
    const key = input.dataset.key!;
    const [on, all] = states.get(key) ?? [off.has(key) ? 0 : 1, 1];
    input.checked = on === all;
    input.indeterminate = on > 0 && on < all;
  }
  update();
}
function updateTexts() {
  const n = tickedTexts().length;
  $("picked").textContent = `${fmt(n)} of ${fmt(shownTexts.length)} ticked`;
  $("tick-all").textContent = n && n === shownTexts.length ? "Select none" : "Select all";
  $("tick-all").hidden = !shownTexts.length;
  go.textContent = n ? `Continue with ${plural(n, "text")}` : "Continue";
  go.disabled = !n;
}

$("search").addEventListener("input", drawTexts);
$("chips").addEventListener("click", (e) => {
  const weight = (e.target as HTMLElement).closest<HTMLElement>("[data-weight]")?.dataset.weight;
  if (weight === undefined) return;
  if (!weight) weightsOn.clear();
  else if (!weightsOn.delete(weight)) weightsOn.add(weight);
  drawTexts();
  [...$("chips").querySelectorAll<HTMLElement>("button")].find((b) => b.dataset.weight === weight)?.focus();
});
$("tick-all").addEventListener("click", () => {
  const all = shownTexts.every((t) => !off.has(t.id));
  for (const t of shownTexts) if (all) off.add(t.id);
    else off.delete(t.id);
  drawTicks();
});
$("tree").addEventListener("change", (e) => {
  const input = e.target as HTMLInputElement;
  for (const t of textsOf(input.dataset.key!)) if (input.checked) off.delete(t.id);
    else off.add(t.id);
  drawTicks();
});
$("tree").addEventListener("click", (e) => {
  const button = (e.target as HTMLElement).closest<HTMLElement>("button");
  if (!button) return;
  const { open, more, show: id } = button.dataset;
  if (id) return send("show", { id });
  if (open) opened.set(open, !isOpen(open));
  if (more) limits.set(more, limit(more) + MAX_LINES);
  const at = [...$("tree").querySelectorAll("button")].indexOf(button as HTMLButtonElement);
  drawTree();
  // The same place in the list: the line itself, or the first new one.
  $("tree").querySelectorAll("button")[at]?.focus({ preventScroll: true });
});

// Switch: the new font, its weights and what goes along

let weights: { style: string; options: string[]; menu: ReturnType<typeof selectMenu>; button: HTMLButtonElement }[] = [];
/** Styles the person picked, so going back to the texts doesn't lose them. */
const remembered = new Map<string, string>();
const include = { styles: true, variables: true, library: false, instances: false };
/** The choices when only some of the texts are ticked. */
const part = { unlink: true, instances: true };
/** What the ticks and filters left: the texts, and whether that is everything that has this font. */
let chosenTexts: TextRow[] = [];
let partial = false;
/** The fonts to replace: the open ones without the new one, whose text is right already. */
let source: Source;
const to = fontPicker($<HTMLInputElement>("to"), () => {
  drawSwitch();
  update();
});
/** Texts outside instances that have one of these bits. */
const count = (f: Source, bits: number) =>
  Object.entries(f.texts).reduce((n, [has, texts]) => n + (Number(has) & bits ? texts : 0), 0);
/** The parts of a text that would change: these fonts, in the weights that are on. */
const usesOf = (t: TextRow) => t.uses.filter((u) => source.families.has(u.family) && (!weightsOn.size || weightsOn.has(u.style)));

function showSwitch() {
  const { families: open } = current!;
  // Fonts of this text first, then all of them.
  const near = used.filter((u) => u.available).map((u) => u.family);
  const known = new Set(near);
  to.set([...near, ...families.map((x) => x.family).filter((x) => !known.has(x))].filter((x) => open.size > 1 || !open.has(x)));
  drawSwitch();
  show("switch");
}
function drawSwitch() {
  source = combine(used.filter((f) => current!.families.has(f.family) && f.family !== to.value), texts);
  chosenTexts = sizeOf(current!) ? tickedTexts().filter((t) => usesOf(t).length) : [];
  partial = chosenTexts.length < sizeOf(source) || (weightsOn.size > 0 && source.styles.some((s) => !weightsOn.has(s.name)));
  $("from").textContent = names([...source.families]);
  drawAlso();
  drawWeights();
  askPreview();
}

/** As many letters as fit next to each other. */
const MAX_SAMPLE = 28;
let asked = 0;
/** Words of the file itself, in the old font and the new one. */
let sample: Sample;
function askPreview() {
  const words = (t: TextRow) => /[\p{L}\p{N}]{2}/u.test(t.text);
  // A font this computer has can be shown, so its text goes first.
  const here = new Set(used.filter((f) => f.available && source.families.has(f.family)).map((f) => f.family));
  const visible = chosenTexts.filter((t) => words(t) && here.has(usesOf(t)[0]?.family));
  const choice = visible.length ? visible : chosenTexts.filter(words);
  const row = choice.find((t) => t.text.length <= MAX_SAMPLE) ?? choice[0];
  const family = [...here, ...source.families][0];
  const from = (row && usesOf(row)[0]) ?? { family, style: used.find((f) => f.family === family)!.styles[0].name };
  const text = row?.text ?? "Aa Bb Cc 123";
  const style = chosen()[from.style];
  sample = {
    text: text.length > MAX_SAMPLE ? `${text.slice(0, MAX_SAMPLE).replace(/\s+\S*$/, "")}…` : text,
    from: { family: from.family, style: from.style },
    to: to.value && style && style !== PICK ? { family: to.value, style } : null,
  };
  asked++;
  send("preview", { ask: asked, sample });
}
/** The last preview: the result shows it again. */
let preview: [Shape | null, Shape | null] = [null, null];
/** Shows the same words twice, in one size so they can be compared. */
function drawWords(ids: [string, string], text: string, fonts: [Sample["to"], Sample["to"]], shapes: [Shape | null, Shape | null], why: [string, string]) {
  const scale = Math.min(1, $(ids[0]).clientWidth / Math.max(...shapes.map((s) => s?.width ?? 1)));
  ids.forEach((id, i) => {
    const [el, font, shape] = [$(id), fonts[i], shapes[i]];
    if (shape && font) {
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", `“${text}” in ${font.family} ${font.style}`);
      el.innerHTML = glyphs(shape, scale);
    } else {
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
      el.innerHTML = `<p>${esc(why[i])}</p>`;
    }
  });
}
function drawPreview(from: Shape | null, after: Shape | null) {
  preview = [from, after];
  drawWords(
    ["old", "new"],
    sample.text,
    [sample.from, sample.to],
    preview,
    [
      used.find((f) => f.family === sample.from.family)?.available ? "No preview for this font." : `No preview: ${sample.from.family} is not on this computer.`,
      sample.to ? "No preview for this font." : to.value ? `Pick a style for ${sample.from.style} to see it.` : "Pick a font to see the change.",
    ],
  );
}

function drawAlso() {
  const f = source;
  const row = (id: string, title: string, sub: string, n: number, checked: boolean): Row | false => n > 0 && { id, title, sub, checked, chip: { text: fmt(n), tone: "neutral" } };
  const here = (n: number) => `${plural(n, "text")} here ${n === 1 ? "uses" : "use"} them`;
  const list = partial
    ? [
        row("unlink", "Text with a style or variable", "It lets go of that link, so other text stays as it is", chosenTexts.filter((t) => usesOf(t).some((u) => u.kind !== DIRECT)).length, part.unlink),
        row("instances", "Text inside instances", "It changes only there, as an override", chosenTexts.filter((t) => t.inside).length, part.instances),
      ]
    : [
        row("styles", "Text styles", here(count(f, STYLE)), f.textStyles, include.styles),
        row("variables", "Variables", here(count(f, VARIABLE)), f.variables.length, include.variables),
        row("library", "Text with library styles", "Its link to the library style or variable is removed", count(f, LIBRARY), include.library),
        row("instances", "Text inside instances", "Most of it follows its component. Tick to switch the rest too, as an override", f.instances, include.instances),
      ];
  const shown = list.filter((r) => !!r) as Row[];
  $("also").hidden = !shown.length;
  $("also-list").innerHTML = rows(shown, { checkable: true });
}

function drawWeights() {
  const target = families.find((f) => f.family === to.value);
  $("weights").hidden = !target;
  weights = [];
  $("weight-list").innerHTML = "";
  if (!target) return;
  const counts = new Map<string, number>();
  for (const t of chosenTexts) for (const style of new Set(usesOf(t).map((u) => u.style))) counts.set(style, (counts.get(style) ?? 0) + 1);
  const styles = partial ? source.styles.filter((s) => counts.has(s.name)).map((s) => ({ name: s.name, count: counts.get(s.name)! })) : source.styles;
  const fontsWith = (style: string) => names(used.filter((f) => source.families.has(f.family) && f.styles.some((s) => s.name === style)).map((f) => f.family), 2);
  $("weight-list").innerHTML = styles
    .map(
      ({ name, count: n }, i) =>
        `<li><div class="row weight"><span class="text"><span class="title" id="w${i}-label">${esc(name)}</span><span class="sub">${n ? plural(n, "text") : "In a text style"}${source.families.size > 1 ? esc(` · ${fontsWith(name)}`) : ""}</span></span>` +
        `<button type="button" class="select" id="w${i}" aria-labelledby="w${i}-label w${i}-value"><span id="w${i}-value"></span>${CHEVRON}</button></div></li>`,
    )
    .join("");
  weights = styles.map(({ name }, i) => {
    const key = `${name}\n${target.family}`;
    const match = remembered.get(key) ?? matchStyle(name, target.styles);
    const near = byCloseness(name, target.styles);
    const options = match ? [match, ...near.filter((s) => s !== match)] : [PICK, ...near];
    const button = $<HTMLButtonElement>(`w${i}`);
    const menu = selectMenu(button, (value) => {
      if (options[value] === PICK) remembered.delete(key);
      else remembered.set(key, options[value]);
      askPreview();
      update();
    });
    menu.set(options);
    return { style: name, options, menu, button };
  });
}
const chosen = () => Object.fromEntries(weights.map((w) => [w.style, w.options[w.menu.value]]));

function updateSwitch() {
  const f = source;
  const todo = weights.filter((w) => w.options[w.menu.value] === PICK);
  for (const w of weights) w.button.classList.toggle("todo", todo.includes(w));
  const everywhere = !partial && ((include.styles && f.textStyles > 0) || (include.variables && f.variables.length > 0));
  const inside = !partial && include.instances ? f.instances : 0;
  const n = partial
    ? chosenTexts.filter((t) => (part.instances || !t.inside) && usesOf(t).some((u) => part.unlink || u.kind === DIRECT)).length
    : count(f, included({ ...include, unlink: false }));
  const extra = partial ? `of ${plural(sizeOf(f), "text")}` : n === 1 ? "text" : "texts";
  $("total").textContent = fmt(n);
  $("total-text").textContent = `${extra} will change${inside ? `, plus up to ${fmt(inside)} in instances` : ""}`;
  go.textContent = n ? `Switch ${plural(n, "text")}` : "Switch font";
  go.disabled = !to.value || todo.length > 0 || (!n && !everywhere && !inside);
  $("todo").hidden = !todo.length;
  $("todo").textContent = `${to.value} has no matching style for ${names(todo.map((w) => w.style))}. ${todo.length > 1 ? "Pick them below, or use the nearest." : "Pick one below."}`;
  $("nearest").hidden = todo.length < 2;
  const fonts = used.filter((u) => f.families.has(u.family));
  const gone = fonts.filter((u) => !u.available).map((u) => u.family);
  const icons = fonts.map((u) => u.family).filter((name) => ICONS.test(name));
  facts("facts", [
    icons.length > 0 && { warn: `${names(icons)} ${icons.length > 1 ? "look like icon fonts. Their" : "looks like an icon font. Its"} icons would turn into words.` },
    everywhere && "Text styles and variables change everywhere in this file, also outside what you checked.",
    partial && f.textStyles + f.variables.length > 0 && "Only the texts you ticked change. Text styles and variables stay as they are.",
    current!.families.has(to.value) && `Text that is in ${to.value} already stays as it is.`,
    gone.length && `${names(gone)} ${gone.length > 1 ? "are" : "is"} not on this computer. ${gone.length > 1 ? "Their" : "Its"} text can still be switched.`,
  ]);
}
$("nearest").addEventListener("click", () => {
  for (const w of weights) if (w.options[w.menu.value] === PICK) remembered.set(`${w.style}\n${to.value}`, w.options[1]);
  drawWeights();
  askPreview();
  update();
  weights[0]?.button.focus();
});
$("also-list").addEventListener("change", (e) => {
  const input = e.target as HTMLInputElement;
  Object.assign(partial ? part : include, { [input.value]: input.checked });
  update();
});

// Redraw

let stale: RedrawFound | null = null;
let staleInstances = false;
/** One of the texts as it is drawn now, and as it should be. */
let staleShapes: [Shape, Shape] | null = null;
const staleFonts = () => [...$("stale-list").querySelectorAll<HTMLInputElement>('input[name="font"]:checked')].map((i) => i.value);

function drawStale(f: RedrawFound, after: Shape | null) {
  stale = f;
  staleInstances = false;
  const instances = f.fonts.reduce((n, x) => n + x.instances, 0);
  const fonts = f.fonts
    .map((x) => {
      const sub = [plural(x.texts, "text"), x.instances && `${fmt(x.instances)} more inside instances`].filter(Boolean).join(", ");
      return `<li><label class="row"><input type="checkbox" name="font" value="${esc(x.family)}" checked />${tile({ family: x.family, available: true })}<span class="text"><span class="title">${esc(x.family)}</span><span class="sub">${esc(sub)}</span></span></label></li>`;
    })
    .join("");
  const { sample: one } = f;
  $("stale-swap").hidden = !one || !after;
  staleShapes = one && after ? [one.now, after] : null;
  const extra = rows([{ id: "instances", title: "Text inside instances", sub: "Most of it follows its component. Tick to redraw the rest too, which can stop its words from following", checked: false }], { checkable: true });
  $("stale-list").innerHTML = fonts + (instances ? extra : "");
}
function updateRedraw() {
  if (!stale) return;
  const picked = staleFonts();
  const [texts, inside] = (["texts", "instances"] as const).map((k) => stale!.fonts.filter((f) => picked.includes(f.family)).reduce((n, f) => n + f[k], 0));
  $("stale-total").textContent = fmt(texts);
  $("stale-text").textContent = `of ${plural(stale.checked, "text")} ${texts === 1 ? "shows" : "show"} other letters`;
  go.textContent = texts ? `Redraw ${plural(texts, "text")}` : "Redraw text";
  go.disabled = !picked.length || (!texts && !(inside && staleInstances));
}
$("stale-list").addEventListener("change", (e) => {
  const box = e.target as HTMLInputElement;
  if (box.name !== "font") staleInstances = box.checked;
  update();
});
function staleNotes(f: RedrawFound) {
  const notes: string[] = [];
  if (f.missing.texts) {
    const more = f.missing.fonts.length - 3;
    notes.push(`${plural(f.missing.texts, "text")} can’t be checked, because this computer doesn’t have ${f.missing.fonts.slice(0, 3).join(", ")}${more > 0 ? ` and ${fmt(more)} more` : ""}.`);
  }
  if (f.unsure) notes.push(`${plural(f.unsure, "text")} can’t be compared and ${f.unsure === 1 ? "is" : "are"} left alone.`);
  return notes.length ? `<ul class="facts">${factRows(notes)}</ul>` : "";
}

// Result

function drawResult(r: Result) {
  const switched = r.mode === "switch";
  const good = r.changed > 0 && !r.failed && !r.broken;
  $("result-icon").className = `tile big ${good ? "good" : "warn"}`;
  $("result-icon").innerHTML = good ? ICON.check : ICON.warn;
  $("result-fonts").textContent = switched ? `${names([...source.families], 2)} to ${to.value}` : "";
  // What changed, in the words of the file.
  const shapes = switched ? preview : staleShapes;
  $("result-swap").hidden = !r.changed || !shapes?.[0] || !shapes[1];
  if (shapes && !$("result-swap").hidden) {
    const fonts: [Sample["to"], Sample["to"]] = switched ? [sample.from, sample.to] : [stale!.sample!.font, stale!.sample!.font];
    drawWords(["result-old", "result-new"], switched ? sample.text : stale!.sample!.text, fonts, shapes, ["", ""]);
  }
  $("result-total").textContent = fmt(r.changed);
  $("result-text").textContent = `${r.changed === 1 ? "text" : "texts"} ${switched ? "switched" : "redrawn"}${r.stopped ? " before you stopped" : ""}`;
  const row = (title: string, n: number, tone: Tone): Row | false => n > 0 && { title, chip: { text: fmt(n), tone } };
  const numbers = [
    row("Text styles switched", r.textStyles, "success"),
    row("Variables switched", r.variables, "success"),
    row("Followed their component", r.followed, "success"),
    row("Left alone, as you chose", r.left, "neutral"),
    row("Inside instances, not changed", r.instances, "warning"),
    row("Failed", r.failed, "danger"),
  ].filter((x) => !!x) as Row[];
  $("numbers").hidden = !numbers.length;
  $("numbers").innerHTML = rows(numbers);
  $("problems").hidden = !r.list.length;
  $("problem-list").innerHTML = rows(r.list.map((x) => ({ id: x.id, title: x.text, sub: x.why })), { clickable: true });
  facts("result-facts", [r.saved ? "To go back, undo, or open “Before Lite Font Switcher” in the version history." : "No version could be saved first. To go back, use undo."]);
  if (r.broken) $("notes").innerHTML = note("The style of a text changed, so the plugin stopped. Undo, then check the first layer above.", "danger");
}
$("problem-list").addEventListener("click", (e) => {
  const id = (e.target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset.id;
  if (id) send("show", { id });
});

// All states

function update() {
  if (state === "start") updateStart();
  else if (state === "fonts") updateFonts();
  else if (state === "texts") updateTexts();
  else if (state === "switch") updateSwitch();
  else if (state === "redraw") updateRedraw();
}
function loading(title: string) {
  origin = state;
  show("loading");
  $("loading-title").textContent = title;
  $("loading-text").textContent = "";
  $("bar").removeAttribute("value");
}
function nothing(title: string, text: string, good = false) {
  show("empty");
  $("empty-icon").className = `tile big${good ? " good" : ""}`;
  $("empty-icon").innerHTML = good ? ICON.check : ICON.search;
  $("empty-title").textContent = title;
  $("empty-text").textContent = text;
}

onMessage<Msg>((m) => {
  if (m.type === "pages") {
    pages = m.pages;
    drawPages();
    update();
  } else if (m.type === "selection") {
    selected = m.count;
    selectedFont = m.font ?? "";
    if (state === "start") update();
  } else if (m.type === "progress" && state === "loading") {
    $("loading-title").textContent = m.title;
    $("loading-text").textContent = m.of ? `${fmt(m.done)} of ${plural(m.of, "text")}` : "Keep this window open.";
    if (m.of) Object.assign($("bar"), { max: m.of, value: m.done });
    else $("bar").removeAttribute("value");
  } else if (m.type === "fonts") {
    ({ used, families, scan } = m);
    [texts, places, complete, current] = [[], [], false, null];
    if (!used.length) return nothing("No text here", "Pick another place to look in, then check again.");
    $<HTMLInputElement>("find").value = "";
    tickedFonts.clear();
    samples.clear();
    show("fonts");
    drawFonts();
    if (startFrom && used.some((f) => f.family === startFrom)) waiting = { families: [startFrom], query: "" };
    else {
      waiting = null;
      if (startFrom) $("notes").innerHTML = note(`${startFrom} is not used where you looked.`);
    }
  } else if (m.type === "texts" && m.scan === scan) {
    if (m.frames.length) places = m.frames;
    for (const t of m.texts) texts.push(t);
    complete = m.done;
    if (!complete || state !== "fonts") return;
    if (waiting) openFonts(waiting.families, waiting.query);
    else drawFonts();
  } else if (m.type === "sample" && m.scan === scan) {
    samples.set(m.family, m.shape);
    // In the list of fonts, or of the fonts to redraw.
    const list = scan ? shownFonts : (stale?.fonts ?? []).map((f) => ({ family: f.family, available: true }));
    const at = list.findIndex((f) => f.family === m.family);
    const old = $(scan ? "font-list" : "stale-list").children[at]?.querySelector(".tile");
    if (old) old.outerHTML = tile(list[at]);
  } else if (m.type === "preview" && m.ask === asked) {
    drawPreview(m.from, m.to);
  } else if (m.type === "stale") {
    if (!m.found.fonts.length) {
      const all = !m.found.missing.texts && !m.found.unsure;
      nothing(
        m.found.checked ? "Nothing to redraw" : "No text here",
        m.found.checked ? `${all ? "Every text" : "All text that could be checked"} shows the letters of its own font.` : "Pick another place to look in, then check again.",
        m.found.checked > 0 && all,
      );
      $("notes").innerHTML = staleNotes(m.found);
      return;
    }
    scan = 0;
    samples.clear();
    drawStale(m.found, m.after);
    show("redraw");
    $("notes").innerHTML = staleNotes(m.found);
    const { sample: one } = m.found;
    if (one && staleShapes) drawWords(["stale-old", "stale-new"], one.text, [one.font, one.font], staleShapes, ["", ""]);
  } else if (m.type === "result") {
    show("result");
    drawResult(m.result);
    go.textContent = "Back to start";
    go.disabled = false;
    go.focus();
  } else if (m.type === "stopped") show(origin);
  else if (m.type === "error") {
    if (state === "loading") show(origin);
    $("notes").innerHTML = note(m.message ?? "Something went wrong.", "danger");
    $("notes").scrollIntoView({ block: "nearest" });
  }
});

function check(from: string) {
  startFrom = from;
  const where = { mode: mode(), scope: scope(), pages: ticked() };
  loading("Finding text…");
  send("check", where);
}
$("same-go").addEventListener("click", () => check(selectedFont));
go.addEventListener("click", () => {
  if (state === "start") check("");
  else if (state === "result") show("start");
  else if (state === "fonts") openFonts(used.map((f) => f.family).filter((f) => tickedFonts.has(f)), wordsFor([...tickedFonts]));
  else if (state === "texts") showSwitch();
  else if (state === "switch") {
    const choices: Include = partial ? { styles: false, variables: false, library: false, ...part } : { ...include, unlink: false };
    const job = { from: [...source.families], to: to.value, styles: chosen(), include: choices, only: partial ? chosenTexts.map((t) => t.id) : null };
    loading("Switching…");
    send("switch", job);
  } else if (state === "redraw") {
    const job = { families: staleFonts(), instances: staleInstances };
    loading("Redrawing…");
    send("redraw", job);
  }
});
$("stop").addEventListener("click", () => {
  $<HTMLButtonElement>("stop").disabled = true;
  send("stop");
});
$("back").addEventListener("click", () => {
  if (state === "switch" && current && sizeOf(current)) show("texts");
  else if (state === "switch" || state === "texts") {
    show("fonts");
    drawFonts();
  } else show("start");
});
// An open list would stay where it was.
document.querySelector("main")!.addEventListener("scroll", () => {
  const open = document.activeElement;
  if (open instanceof HTMLElement && open.getAttribute("aria-expanded") === "true") open.blur();
});

show("start");
send("ready");
