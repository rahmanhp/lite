import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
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

export type Labels = typeof LABELS;

export type JsonViewerProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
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

export const isBranch = (value: unknown): value is object => typeof value === "object" && value !== null;
