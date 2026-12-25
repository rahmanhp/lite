export const LABELS = {
  of: "{used} of {limit}",
  left: "{left} left",
  full: "Limit reached",
  over: "{over} over the limit",
};

/** One part of the bar. */
export type UsagePart = { label: string; value: number };

export const PARTS = ["bg-primary", "bg-info", "bg-success", "bg-warning", "bg-fg-muted"];
