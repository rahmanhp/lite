"use client";

import { CheckStrokeIcon, ColumnsStrokeIcon, FileCodeStrokeIcon, RowsStrokeIcon } from "@liteds/icons-react";
import { Fragment, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";

const LABELS = {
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

type Line = { kind: "same" | "add" | "remove"; text: string; old?: number; new?: number; /** The changed part. */ mark?: [number, number] };

export type DiffViewerProps = Omit<ComponentProps<"figure">, "children" | "onReset"> & {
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
const LIMIT = 4_000_000;
const split = (text: string) => (text === "" ? [] : text.replace(/\n$/, "").split("\n"));

/** Line by line, with the longest common run of lines kept. */
function diff(before: string, after: string): Line[] {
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
function pairUp(lines: Line[]) {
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
function fold(lines: Line[], context: number) {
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
function pairs(lines: Line[]): [Line | null, Line | null][] {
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

const ROW = { same: "", add: "bg-success-subtle", remove: "bg-danger-subtle" };
const SIGN = { same: " ", add: "+", remove: "−" };
const SIGN_TONE = { same: "", add: "text-success", remove: "text-danger" };
const MARK = { same: "", add: "bg-success/20", remove: "bg-danger/20" };

function Text({ line }: { line: Line }): ReactNode {
  if (!line.mark || line.mark[0] === line.mark[1]) return line.text || " ";
  const [from, to] = line.mark;
  return (
    <>
      {line.text.slice(0, from)}
      <span className={cn("rounded-sm", MARK[line.kind])}>{line.text.slice(from, to)}</span>
      {line.text.slice(to)}
    </>
  );
}

const NUMBER = "w-10 pr-2 text-right align-top text-caption leading-5 text-fg-muted tabular-nums select-none";
const CODE = "py-0 pr-4 pl-1 align-top break-all whitespace-pre-wrap sm:wrap-anywhere sm:break-normal";

/**
 * What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches
 * without changes are folded. One column by default, or side by side where there is room.
 */
export function DiffViewer({
  name,
  before,
  after,
  view = "unified",
  onViewChange,
  context = 3,
  status,
  onAccept,
  onReject,
  labels,
  className,
  ...props
}: DiffViewerProps) {
  const l = { ...LABELS, ...labels };
  const lines = useMemo(() => diff(before, after), [before, after]);
  const parts = useMemo(() => fold(lines, context), [lines, context]);
  const [open, setOpen] = useState<number[]>([]);
  const added = lines.filter((line) => line.kind === "add").length;
  const removed = lines.filter((line) => line.kind === "remove").length;

  const sign = (line: Line) => (
    <td className={cn("w-5 pl-1 text-center align-top select-none", SIGN_TONE[line.kind])}>
      <span aria-hidden="true">{SIGN[line.kind]}</span>
      {line.kind !== "same" && <span className="sr-only">{line.kind === "add" ? l.add : l.remove}</span>}
    </td>
  );
  const unified = (list: Line[]) =>
    list.map((line) => (
      <tr key={`${line.old}-${line.new}`} data-kind={line.kind} className={ROW[line.kind]}>
        <td className={NUMBER}>{line.old}</td>
        <td className={NUMBER}>{line.new}</td>
        {sign(line)}
        <td className={CODE}>
          <Text line={line} />
        </td>
      </tr>
    ));
  const half = (line: Line | null, side: "old" | "new") => {
    const tone = line ? ROW[line.kind] : "bg-surface";
    return (
      <>
        <td className={cn(NUMBER, tone, side === "new" && "border-l border-line")}>{line?.[side]}</td>
        <td className={cn(CODE, "pl-2", tone)}>
          {line && line.kind !== "same" && <span className="sr-only">{line.kind === "add" ? l.add : l.remove} </span>}
          {line && <Text line={line} />}
        </td>
      </>
    );
  };
  const sideBySide = (list: Line[]) =>
    pairs(list).map(([left, right]) => (
      <tr key={`${left?.old}-${right?.new}`}>
        {half(left, "old")}
        {half(right, "new")}
      </tr>
    ));

  return (
    <figure
      data-slot="diff-viewer"
      data-view={view}
      className={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <figcaption className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-surface py-1.5 pr-1.5 pl-3">
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <FileCodeStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
          <span title={name} className="truncate font-mono text-caption text-fg">
            {name}
          </span>
          <span className="flex shrink-0 gap-1.5 font-mono text-caption font-medium">
            <span className="text-success">
              <span aria-hidden="true">+{added}</span>
              <span className="sr-only">{l.added(added)}</span>
            </span>
            <span className="text-danger">
              <span aria-hidden="true">−{removed}</span>
              <span className="sr-only">{l.removed(removed)}</span>
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {onViewChange && (
            <IconButton
              size="sm"
              aria-label={view === "split" ? l.unified : l.split}
              onClick={() => onViewChange(view === "split" ? "unified" : "split")}
            >
              {view === "split" ? <RowsStrokeIcon /> : <ColumnsStrokeIcon />}
            </IconButton>
          )}
          {status === "waiting" && (
            <>
              <Button size="sm" variant="ghost" onClick={onReject}>
                {l.reject}
              </Button>
              <Button size="sm" onClick={onAccept}>
                {l.accept}
              </Button>
            </>
          )}
          <span role="status" className="text-caption font-medium empty:hidden">
            {status && status !== "waiting" && (
              <span
                className={cn(
                  "mr-1.5 inline-flex animate-spring-in items-center gap-1",
                  status === "accepted" ? "text-success" : "text-fg-muted",
                )}
              >
                {status === "accepted" && <CheckStrokeIcon aria-hidden="true" className="size-3.5" />}
                {l[status]}
              </span>
            )}
          </span>
        </span>
      </figcaption>
      {added + removed === 0 ? (
        <p className="px-4 py-6 text-center text-small text-fg-muted">{l.same}</p>
      ) : (
        <table className={cn("w-full border-collapse font-mono text-code text-fg", view === "split" && "table-fixed")}>
          {view === "split" && (
            <colgroup>
              <col className="w-10" />
              <col />
              <col className="w-10" />
              <col />
            </colgroup>
          )}
          <tbody>
            {parts.map((part) => (
              <Fragment key={part.from}>
                {part.hidden && !open.includes(part.from) ? (
                  <tr>
                    <td colSpan={4} className="p-0">
                      <button
                        type="button"
                        onClick={() => setOpen([...open, part.from])}
                        className="flex h-8 w-full cursor-pointer items-center justify-center bg-surface font-sans text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:-outline-offset-2"
                      >
                        {l.hidden(part.lines.length)}
                      </button>
                    </td>
                  </tr>
                ) : view === "split" ? (
                  sideBySide(part.lines)
                ) : (
                  unified(part.lines)
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}
