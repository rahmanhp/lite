import type { InjectionKey, Ref } from "vue";

export type TabsStyle = "line" | "pill";

export const StyleContext: InjectionKey<Readonly<Ref<TabsStyle>>> = Symbol("StyleContext");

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
