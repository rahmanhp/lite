import { Tabs as TabsPrimitive } from "bits-ui";
import { createContext } from "@/lib/context";

export type TabsStyle = "line" | "pill";

export const StyleContext = createContext<TabsStyle>("line");

export type TabsProps<T extends string = string> = Omit<TabsPrimitive.RootProps, "value" | "onValueChange"> & {
  value?: T;
  /** The one that is chosen at first. */
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};

export const LIST = {
  // The baseline is an inset shadow, not a border, so the selected tab's 2px underline covers it without overflowing
  // the list (a 1px overflow made a scrolling list show scrollbars on Windows).
  line: "flex w-full items-end gap-0 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-line)]",
  pill: "inline-flex items-center gap-0.5 rounded-md bg-muted p-1",
} as const;

export const TRIGGER = {
  line: "h-10 border-b-2 border-transparent px-3 hover:text-fg data-[state=active]:border-fg data-[state=active]:text-fg",
  pill: "h-8 rounded-sm px-3 hover:text-fg data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm",
} as const;
