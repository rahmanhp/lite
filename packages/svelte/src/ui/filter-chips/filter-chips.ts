import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import { cn } from "@/lib/cn";
import type { RenderNode } from "@/lib/node";

export const LABELS = { clear: "Clear all" };

export const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-small font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    on ? "border-link bg-primary-subtle text-link" : "border-line bg-bg text-fg hover:bg-muted",
  );

export type FilterChipsProps = HTMLAttributes<HTMLDivElement> & {
  /** Names the group, such as "Filter tasks". */
  "aria-label": string;
  /** Shows Clear all when set. Set it only while a filter is on. */
  onClear?: () => void;
  /** Keep the chips in one row that scrolls sideways, as on a phone. */
  scroll?: boolean;
  labels?: Partial<typeof LABELS>;
};

export type FilterChipProps = Omit<HTMLButtonAttributes, "onchange"> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** How many results the filter gives. */
  count?: number;
  /** Shown while the chip is off; the check takes its place. */
  icon?: RenderNode;
};

export type FilterChipMenuProps = Omit<HTMLButtonAttributes, "value" | "defaultValue" | "onchange" | "children"> & {
  /** What the values are, such as "Status". */
  label: string;
  options: { value: string; label: string }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};
