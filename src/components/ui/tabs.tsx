"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import { createContext, useContext, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

type TabsStyle = "line" | "pill";
const StyleContext = createContext<TabsStyle>("line");

export const Tabs = TabsPrimitive.Root;

const LIST = {
  // The baseline is an inset shadow, not a border, so the selected tab's 2px underline covers it without overflowing
  // the list (a 1px overflow made a scrolling list show scrollbars on Windows).
  line: "flex w-full items-end gap-0 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-line)]",
  pill: "inline-flex items-center gap-0.5 rounded-md bg-muted p-1",
} as const;

const TRIGGER = {
  line: "h-10 rounded-t-sm border-b-2 border-transparent px-3 hover:text-fg focus-visible:bg-muted focus-visible:outline-none data-[state=active]:border-fg data-[state=active]:text-fg",
  pill: "h-8 rounded-sm px-3 hover:text-fg focus-visible:outline-1 focus-visible:outline-offset-0 focus-visible:outline-line-strong data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm",
} as const;

/**
 * Figma `Web / Tabs`: Line (2px `fg` underline on the selected tab) or Pill (selected tab on `bg` over `muted`). Keyboard
 * focus shows as a `muted` tint (Line) or a thin `line-strong` outline (Pill) instead of the blue ring.
 */
export function TabsList({ className, variant = "line", ...props }: ComponentProps<typeof TabsPrimitive.List> & { variant?: TabsStyle }) {
  return (
    <StyleContext.Provider value={variant}>
      <TabsPrimitive.List data-slot="tabs-list" className={cn(LIST[variant], className)} {...props} />
    </StyleContext.Provider>
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = useContext(StyleContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-small font-semibold whitespace-nowrap text-fg-muted transition-colors focus-visible:text-fg disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
        TRIGGER[variant],
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("pt-4", className)} {...props} />;
}
