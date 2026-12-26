import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  added: (count: number) => (count === 1 ? "1 line added" : `${count} lines added`),
  removed: (count: number) => (count === 1 ? "1 line removed" : `${count} lines removed`),
  /** Read before a changed line. */
  add: "Added",
  remove: "Removed",
  hidden: (count: number) => (count === 1 ? "Show 1 line without changes" : `Show ${count} lines without changes`),
  unified: "Show in one column",
  split: "Show side by side",
  accept: "Accept",
  reject: "Reject",
  accepted: "Accepted",
  rejected: "Rejected",
  same: "No changes",
};

export type Line = {
  kind: "same" | "add" | "remove";
  text: string;
  old?: number;
  new?: number;
  /** The changed part. */ mark?: [number, number];
};

export type DiffViewerProps = Omit<HTMLAttributes<HTMLElement>, "children" | "onreset"> & {
  /** Path of the file. */
  name: string;
  before: string;
  after: string;
  view?: "unified" | "split";
  /** Shows the switch between the two views when set. */
  onViewChange?: (view: "unified" | "split") => void;
  /** Lines without changes that stay visible around a change. */
  context?: number;
  /** Shows Accept and Reject. After an answer, the header says which one. */
  status?: "waiting" | "accepted" | "rejected";
  onAccept?: () => void;
  onReject?: () => void;
  labels?: Partial<typeof LABELS>;
};

/** Above this many pairs of lines, a changed block is shown as removed and then added, without looking for equal lines. */
export const LIMIT = 4_000_000;

export const split = (text: string) => (text === "" ? [] : text.replace(/\n$/, "").split("\n"));

/** Line by line, with the longest common run of lines kept. */
export function diff(before: string, after: string): Line[] {
  const a = split(before);
  const b = split(after);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  const n = a.length - start - end;
  const m = b.length - start - end;
  const lines: Line[] = [];
  const same = (i: number, j: number) => lines.push({ kind: "same", text: a[i], old: i + 1, new: j + 1 });
  for (let i = 0; i < start; i += 1) same(i, i);

  if (n * m <= LIMIT) {
    const width = m + 1;
    const longest = new Uint32Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i -= 1)
      for (let j = m - 1; j >= 0; j -= 1)
        longest[i * width + j] =
          a[start + i] === b[start + j]
            ? longest[(i + 1) * width + j + 1] + 1
            : Math.max(longest[(i + 1) * width + j], longest[i * width + j + 1]);
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[start + i] === b[start + j]) {
        same(start + i, start + j);
        i += 1;
        j += 1;
      } else if (i < n && (j === m || longest[(i + 1) * width + j] >= longest[i * width + j + 1])) {
        lines.push({ kind: "remove", text: a[start + i], old: start + i + 1 });
        i += 1;
      } else {
        lines.push({ kind: "add", text: b[start + j], new: start + j + 1 });
        j += 1;
      }
    }
  } else {
    for (let i = 0; i < n; i += 1) lines.push({ kind: "remove", text: a[start + i], old: start + i + 1 });
    for (let j = 0; j < m; j += 1) lines.push({ kind: "add", text: b[start + j], new: start + j + 1 });
  }
  for (let i = 0; i < end; i += 1) same(a.length - end + i, b.length - end + i);
  return pairUp(lines);
}

/** In a block with as many removed as added lines, marks what changed inside each pair. */
export function pairUp(lines: Line[]) {
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].kind === "same") continue;
    let to = i;
    while (to < lines.length && lines[to].kind !== "same") to += 1;
    const removed = lines.slice(i, to).filter((line) => line.kind === "remove");
    const added = lines.slice(i, to).filter((line) => line.kind === "add");
    lines.splice(i, to - i, ...removed, ...added);
    if (removed.length === added.length) {
      removed.forEach((line, k) => {
        const other = added[k];
        const short = Math.min(line.text.length, other.text.length);
        let from = 0;
        while (from < short && line.text[from] === other.text[from]) from += 1;
        let back = 0;
        while (back < short - from && line.text[line.text.length - 1 - back] === other.text[other.text.length - 1 - back]) back += 1;
        // Two lines with little in common are simply different lines.
        if ((from + back) * 2 < short) return;
        line.mark = [from, line.text.length - back];
        other.mark = [from, other.text.length - back];
      });
    }
    i = to;
  }
  return lines;
}

/** Changes with `context` lines around them; a number is a run of hidden lines, starting at that index. */
export function fold(lines: Line[], context: number) {
  const near = new Uint8Array(lines.length);
  lines.forEach((line, i) => {
    if (line.kind === "same") return;
    near.fill(1, Math.max(0, i - context), i + context + 1);
  });
  const parts: { from: number; lines: Line[]; hidden: boolean }[] = [];
  lines.forEach((line, i) => {
    const hidden = !near[i];
    const last = parts[parts.length - 1];
    if (last && last.hidden === hidden) last.lines.push(line);
    else parts.push({ from: i, lines: [line], hidden });
  });
  // One hidden line takes as much room as the button that hides it.
  return parts.map((part) => (part.lines.length < 2 ? { ...part, hidden: false } : part));
}

/** Rows of the split view: a removed line next to the added line that takes its place. */
export function pairs(lines: Line[]): [Line | null, Line | null][] {
  const rows: [Line | null, Line | null][] = [];
  for (let i = 0; i < lines.length; ) {
    if (lines[i].kind === "same") {
      rows.push([lines[i], lines[i]]);
      i += 1;
      continue;
    }
    const removed: Line[] = [];
    const added: Line[] = [];
    while (i < lines.length && lines[i].kind !== "same") {
      (lines[i].kind === "remove" ? removed : added).push(lines[i]);
      i += 1;
    }
    for (let k = 0; k < Math.max(removed.length, added.length); k += 1) rows.push([removed[k] ?? null, added[k] ?? null]);
  }
  return rows;
}

export const ROW = { same: "", add: "bg-success-subtle", remove: "bg-danger-subtle" };

export const SIGN = { same: " ", add: "+", remove: "−" };

export const SIGN_TONE = { same: "", add: "text-success", remove: "text-danger" };

export const MARK = { same: "", add: "bg-success/20", remove: "bg-danger/20" };

export const NUMBER = "w-10 pr-2 text-right align-top text-caption leading-5 text-fg-muted tabular-nums select-none";

export const CODE = "py-0 pr-4 pl-1 align-top break-all whitespace-pre-wrap sm:wrap-anywhere sm:break-normal";
