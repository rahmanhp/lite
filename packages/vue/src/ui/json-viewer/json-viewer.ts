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

export const isBranch = (value: unknown): value is object => typeof value === "object" && value !== null;
