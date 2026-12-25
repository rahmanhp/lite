"use client";

import { CaretRightStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { fill } from "./input-utils";
import { CopyAction } from "./key-value-list";

const LABELS = {
  json: "JSON",
  copy: "Copy JSON",
  copied: "Copied",
  expand: "Open all",
  collapse: "Close all",
  items: "{count} items",
  oneItem: "1 item",
  keys: "{count} keys",
  oneKey: "1 key",
  more: "Show {count} more",
};
type Labels = typeof LABELS;

export type JsonViewerProps = Omit<ComponentProps<"div">, "children"> & {
  /** Anything `JSON.stringify` can write. */
  value: unknown;
  /** Levels that are open at the start. */
  defaultDepth?: number;
  /** Entries of a list or an object shown at first; a button shows more. */
  pageSize?: number;
  /** In the bar on top, such as a file name. */
  title?: string;
  labels?: Partial<Labels>;
};

const isBranch = (value: unknown): value is object => typeof value === "object" && value !== null;

/** Data as a tree that opens and closes, colored by kind, with a button that copies all of it. */
export function JsonViewer({ value, defaultDepth = 1, pageSize = 50, title, labels, className, ...props }: JsonViewerProps) {
  const l = { ...LABELS, ...labels };
  // "Open all" and "Close all" build the tree again with another depth.
  const [depth, setDepth] = useState({ levels: defaultDepth, run: 0 });
  const all = depth.levels === Infinity;
  return (
    <div data-slot="json-viewer" className={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)} {...props}>
      <div className="flex h-10 items-center gap-1 border-b border-line bg-surface pr-2 pl-4">
        <span className="min-w-0 flex-1 truncate text-caption font-medium text-fg-muted">{title ?? l.json}</span>
        <button
          type="button"
          onClick={() => setDepth({ levels: all ? 1 : Infinity, run: depth.run + 1 })}
          className="h-6 shrink-0 cursor-pointer rounded-sm px-2 text-caption font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg"
        >
          {all ? l.collapse : l.expand}
        </button>
        <CopyAction text={JSON.stringify(value, null, 2) ?? ""} label={l.copy} done={l.copied} />
      </div>
      <div role="region" aria-label={title ?? l.json} tabIndex={0} className="max-h-96 overflow-auto py-2 pr-4 pl-2 font-mono text-code -outline-offset-2">
        <ul role="list" key={depth.run} className="min-w-max">
          <Node value={value} level={0} open={depth.levels} pageSize={pageSize} l={l} />
        </ul>
      </div>
    </div>
  );
}

function Node({ name, value, level, open: openTo, pageSize, l }: { name?: string; value: unknown; level: number; open: number; pageSize: number; l: Labels }) {
  const [open, setOpen] = useState(level < openTo);
  const [shown, setShown] = useState(pageSize);
  const key = name !== undefined && (
    <>
      <span className="text-fg">{name}</span>
      <span className="text-fg-muted">: </span>
    </>
  );
  if (!isBranch(value)) {
    return (
      <li className="py-px pl-5 whitespace-pre">
        {key}
        <Leaf value={value} />
      </li>
    );
  }
  const list = Array.isArray(value);
  const entries: [string, unknown][] = list ? value.map((item, i) => [String(i), item]) : Object.entries(value);
  const count = entries.length;
  const size = fill(list ? (count === 1 ? l.oneItem : l.items) : count === 1 ? l.oneKey : l.keys, { count });
  const [start, end] = list ? "[]" : "{}";
  if (count === 0) {
    return (
      <li className="py-px pl-5 whitespace-pre">
        {key}
        <span className="text-fg-muted">
          {start}
          {end}
        </span>
      </li>
    );
  }
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer items-center rounded-sm py-px pr-1.5 whitespace-pre transition-colors hover:bg-muted"
      >
        <span className="flex w-5 shrink-0 justify-center">
          <CaretRightStrokeIcon aria-hidden="true" className={cn("size-3 text-fg-muted transition-transform", open && "rotate-90")} />
        </span>
        <span>
          {key}
          <span className="text-fg-muted">
            {start}
            {!open && `…${end}`} <span className="text-caption">{size}</span>
          </span>
        </span>
      </button>
      {open && (
        <>
          <ul role="list" className="ml-2.5 border-l border-line pl-2">
            {entries.slice(0, shown).map(([child, item]) => (
              <Node key={child} name={child} value={item} level={level + 1} open={openTo} pageSize={pageSize} l={l} />
            ))}
            {count > shown && (
              <li className="py-px pl-5">
                <button type="button" onClick={() => setShown(shown + pageSize)} className="cursor-pointer rounded-sm font-sans text-caption font-medium text-link hover:underline">
                  {fill(l.more, { count: Math.min(pageSize, count - shown) })}
                </button>
              </li>
            )}
          </ul>
          <span aria-hidden="true" className="block pl-5 text-fg-muted">
            {end}
          </span>
        </>
      )}
    </li>
  );
}

function Leaf({ value }: { value: unknown }) {
  if (typeof value === "string") return <span className="text-success">{JSON.stringify(value)}</span>;
  if (typeof value === "number") return <span className="text-link">{String(value)}</span>;
  if (typeof value === "boolean") return <span className="text-warning">{String(value)}</span>;
  return <span className="text-fg-muted">{value === undefined ? "undefined" : String(value)}</span>;
}
