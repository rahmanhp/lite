/** What a line is. */
export type BlockKind = "paragraph" | "heading2" | "heading3" | "bulletList" | "orderedList" | "blockquote";
/** How a character looks. */
export type Marks = { bold?: boolean; italic?: boolean; underline?: boolean; strike?: boolean; code?: boolean; link?: string };
export type Mark = Exclude<keyof Marks, "link">;
export type Run = { text: string; marks: Marks };
export type Block = { kind: BlockKind; runs: Run[] };

/** The text while it is edited: the marks of every character and the kind of every line. */
export type Draft = { text: string; marks: Marks[]; kinds: BlockKind[] };

const NONE: Marks = {};
const MARKS = ["bold", "italic", "underline", "strike", "code"] as const;
const same = (a: Marks | undefined, b: Marks) => a !== undefined && a.link === b.link && MARKS.every((mark) => Boolean(a[mark]) === Boolean(b[mark]));

export function blocksOf({ text, marks, kinds }: Draft): Block[] {
  let at = 0;
  return text.split("\n").map((line, i) => {
    const runs: Run[] = [];
    for (let k = 0; k < line.length; k += 1) {
      const look = marks[at + k] ?? NONE;
      const last = runs[runs.length - 1];
      if (last && same(last.marks, look)) last.text += line[k];
      else runs.push({ text: line[k]!, marks: look });
    }
    at += line.length + 1;
    return { kind: kinds[i] ?? "paragraph", runs };
  });
}

const escaped = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TAGS = { bold: "strong", italic: "em", underline: "u", strike: "s", code: "code" } as const;
const GROUPS: Partial<Record<BlockKind, string>> = { bulletList: "ul", orderedList: "ol", blockquote: "blockquote" };
const LINES: Record<BlockKind, string> = { paragraph: "p", heading2: "h2", heading3: "h3", bulletList: "li", orderedList: "li", blockquote: "p" };

function runHtml({ text, marks }: Run) {
  const tags = MARKS.filter((mark) => marks[mark]).map((mark) => TAGS[mark]);
  const inside = tags.map((tag) => `<${tag}>`).join("") + escaped(text) + [...tags].reverse().map((tag) => `</${tag}>`).join("");
  return marks.link ? `<a href="${escaped(marks.link)}">${inside}</a>` : inside;
}

/** The text as HTML, the same as the editors of Lite on other platforms write. Empty text gives an empty string. */
export function toHtml(draft: Draft) {
  if (draft.text === "" && draft.kinds[0] === "paragraph") return "";
  let html = "";
  let open: string | undefined;
  for (const { kind, runs } of blocksOf(draft)) {
    const group = GROUPS[kind];
    if (group !== open) {
      if (open) html += `</${open}>`;
      if (group) html += `<${group}>`;
      open = group;
    }
    html += `<${LINES[kind]}>${runs.map(runHtml).join("")}</${LINES[kind]}>`;
  }
  return open ? `${html}</${open}>` : html;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
const unescaped = (text: string) =>
  text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, name: string) => {
    if (name[0] !== "#") return ENTITIES[name] ?? all;
    const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

/** Reads the HTML of `toHtml` and of other editors. Tags it does not know give only their text. */
export function fromHtml(html: string): Draft {
  const blocks: Block[] = [];
  const lists: BlockKind[] = [];
  const looks: [tag: string, marks: Marks][] = [];
  let quotes = 0;
  let now: Block | null = null;
  const around = (): BlockKind => lists[lists.length - 1] ?? (quotes > 0 ? "blockquote" : "paragraph");
  const end = (keepEmpty: boolean) => {
    if (!now) return;
    const last = now.runs[now.runs.length - 1];
    if (last) last.text = last.text.replace(/ +$/, "");
    now.runs = now.runs.filter((run) => run.text !== "");
    if (keepEmpty || now.runs.length > 0) blocks.push(now);
    now = null;
  };
  const begin = (kind: BlockKind) => {
    end(false);
    now = { kind, runs: [] };
  };
  for (const [, slash, name, rest, words] of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-z][a-z0-9]*)([^>]*)>|([^<]+)/gi)) {
    if (words !== undefined) {
      const block = now as Block | null;
      const last = block?.runs[block.runs.length - 1];
      let text = unescaped(words.replace(/[ \t\r\n]+/g, " "));
      if (!last || last.text.endsWith(" ")) text = text.replace(/^ +/, "");
      if (text === "") continue;
      if (!block) begin(around());
      const look = looks[looks.length - 1]?.[1] ?? NONE;
      if (last && same(last.marks, look)) last.text += text;
      else (now as Block | null)!.runs.push({ text, marks: look });
      continue;
    }
    if (!name) continue;
    const tag = name.toLowerCase();
    const opens = slash === "";
    if (/^(p|div|pre|li)$/.test(tag)) opens ? begin(around()) : end(tag !== "div");
    else if (/^h[1-6]$/.test(tag)) opens ? begin(tag < "h3" ? "heading2" : "heading3") : end(true);
    else if (tag === "br") {
      const kind = (now as Block | null)?.kind ?? around();
      if (!now) begin(kind);
      end(true);
      begin(kind);
    } else if (tag === "ul" || tag === "ol") {
      end(false);
      if (opens) lists.push(tag === "ul" ? "bulletList" : "orderedList");
      else lists.pop();
    } else if (tag === "blockquote") {
      end(false);
      quotes = Math.max(0, quotes + (opens ? 1 : -1));
    } else {
      const mark = ({ b: "bold", strong: "bold", i: "italic", em: "italic", u: "underline", s: "strike", del: "strike", strike: "strike", code: "code", a: "link" } as const)[tag];
      if (!mark) continue;
      if (opens) {
        const href = /href\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(rest ?? "");
        looks.push([tag, { ...looks[looks.length - 1]?.[1], [mark]: mark === "link" ? (safeLink(unescaped(href?.[1] ?? href?.[2] ?? "")) ?? undefined) : true }]);
      } else {
        const at = looks.map(([open]) => open).lastIndexOf(tag);
        if (at >= 0) looks.splice(at, 1);
      }
    }
  }
  end(false);
  if (blocks.length === 0) return { text: "", marks: [], kinds: ["paragraph"] };
  const marks: Marks[] = [];
  blocks.forEach((block, i) => {
    if (i > 0) marks.push(NONE);
    for (const run of block.runs) for (let k = 0; k < run.text.length; k += 1) marks.push(run.marks);
  });
  return { text: blocks.map((block) => block.runs.map((run) => run.text).join("")).join("\n"), marks, kinds: blocks.map((block) => block.kind) };
}

/** "example.com" means a website; only addresses that open a page or a mail are kept. */
export function safeLink(text: string) {
  const link = text.trim();
  if (link === "" || /\s/.test(link)) return null;
  if (/^(https?:|mailto:)/i.test(link)) return link;
  return /^[a-z][a-z\d+.-]*:(?!\d)/i.test(link) ? null : `https://${link}`;
}

const lineAt = (text: string, place: number) => text.slice(0, place).split("\n").length - 1;
const startOf = (text: string, line: number) =>
  text
    .split("\n")
    .slice(0, line)
    .reduce((sum, words) => sum + words.length + 1, 0);
const withKind = (draft: Draft, line: number, kind: BlockKind): Draft => ({ ...draft, kinds: draft.kinds.map((now, i) => (i === line ? kind : now)) });

/** What stands in front of each line on the screen. It is not part of the text. */
export function markersOf(draft: Draft) {
  let number = 0;
  return draft.kinds.map((kind) => {
    number = kind === "orderedList" ? number + 1 : 0;
    return kind === "bulletList" ? "•  " : kind === "orderedList" ? `${number}.  ` : kind === "blockquote" ? "│  " : "";
  });
}
/** The text on the screen: the lines with their markers. */
export function shownText(draft: Draft) {
  const markers = markersOf(draft);
  return draft.text
    .split("\n")
    .map((line, i) => markers[i] + line)
    .join("\n");
}
/** From a place in the text on the screen to one in the text itself. Inside a marker, it is the start of the line. */
export function toText(draft: Draft, shown: number) {
  const markers = markersOf(draft);
  let before = 0;
  let at = 0;
  const lines = draft.text.split("\n");
  for (const [i, line] of lines.entries()) {
    const marker = markers[i]!.length;
    if (shown <= before + marker + line.length || i === lines.length - 1) return at + Math.min(line.length, Math.max(0, shown - before - marker));
    before += marker + line.length + 1;
    at += line.length + 1;
  }
  return at;
}
export function toShown(draft: Draft, place: number) {
  return place + markersOf(draft)
    .slice(0, lineAt(draft.text, place) + 1)
    .reduce((sum, marker) => sum + marker.length, 0);
}

/** The marks of what people type next at a place. */
export const marksAt = (draft: Draft, place: number): Marks => (place > 0 && draft.text[place - 1] !== "\n" ? draft.marks[place - 1] : draft.marks[place]) ?? NONE;

/** Puts `added` in place of the characters from `from` to `to`. */
export function replace(draft: Draft, from: number, to: number, added: string, marks: Marks): Draft {
  const removed = draft.text.slice(from, to);
  const line = lineAt(draft.text, from);
  const kind = draft.kinds[line]!;
  const words = draft.text.split("\n")[line]!;
  // Enter in an empty item ends the list.
  if (added === "\n" && removed === "" && words === "" && kind !== "paragraph") return withKind(draft, line, "paragraph");
  const after = kind === "heading2" || kind === "heading3" ? "paragraph" : kind;
  const lines = added.split("\n").length - 1;
  const pushesDown = lines > 0 && from === startOf(draft.text, line) && removed === "" && words !== "";
  return {
    text: draft.text.slice(0, from) + added + draft.text.slice(to),
    marks: [...draft.marks.slice(0, from), ...Array.from(added.split(""), () => marks), ...draft.marks.slice(to)],
    kinds: [...draft.kinds.slice(0, line), ...(pushesDown ? [...new Array<BlockKind>(lines).fill(after), kind] : [kind, ...new Array<BlockKind>(lines).fill(after)]), ...draft.kinds.slice(line + removed.split("\n").length)],
  };
}

/** The draft after the text on the screen became `next`, and where the caret is in the text. */
export function edited(draft: Draft, next: string, typed: Marks): { draft: Draft; caret: number } {
  const old = shownText(draft);
  let prefix = 0;
  while (prefix < old.length && prefix < next.length && old[prefix] === next[prefix]) prefix += 1;
  let suffix = 0;
  while (suffix < old.length - prefix && suffix < next.length - prefix && old[old.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix += 1;
  const added = next.slice(prefix, next.length - suffix);
  const from = toText(draft, prefix);
  const to = toText(draft, old.length - suffix);
  const line = lineAt(draft.text, to);
  // Backspace in front of an item eats its marker: the line becomes a paragraph.
  if (added === "" && draft.kinds[line] !== "paragraph" && to === startOf(draft.text, line) && old.length - suffix > prefix) return { draft: withKind(draft, line, "paragraph"), caret: to };
  const result = replace(draft, from, to, added, typed);
  const caret = result.text === draft.text ? from : from + added.length;
  return shortcut(result, caret) ?? { draft: result, caret };
}

const SHORTCUTS: Record<string, BlockKind> = { "- ": "bulletList", "* ": "bulletList", "1. ": "orderedList", "## ": "heading2", "### ": "heading3", "> ": "blockquote" };
/** "- " or "## " at the start of a paragraph turns it into a list or a heading. */
function shortcut(draft: Draft, caret: number) {
  const line = lineAt(draft.text, caret);
  const start = startOf(draft.text, line);
  const kind = SHORTCUTS[draft.text.slice(start, caret)];
  if (!kind || draft.kinds[line] !== "paragraph") return null;
  return { draft: withKind({ ...draft, text: draft.text.slice(0, start) + draft.text.slice(caret), marks: [...draft.marks.slice(0, start), ...draft.marks.slice(caret)] }, line, kind), caret: start };
}

export const restyled = (draft: Draft, from: number, to: number, change: (marks: Marks) => Marks): Draft => ({ ...draft, marks: draft.marks.map((marks, i) => (i >= from && i < to ? change(marks) : marks)) });

/** Turns the lines from `from` to `to` into `kind`, or back into paragraphs when they all are. */
export function turned(draft: Draft, from: number, to: number, kind: BlockKind): Draft {
  const [first, last] = [lineAt(draft.text, from), lineAt(draft.text, to)];
  const all = draft.kinds.slice(first, last + 1).every((now) => now === kind);
  return { ...draft, kinds: draft.kinds.map((now, i) => (i >= first && i <= last ? (all ? "paragraph" : kind) : now)) };
}
export const kindAt = (draft: Draft, place: number) => draft.kinds[lineAt(draft.text, place)] ?? "paragraph";
