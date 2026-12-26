/** @jsxImportSource preact */
import { createContext, useContext } from "preact/compat";
import { cn } from "@/lib/cn";
import { Tabs as TabsPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { LIST, type TabsStyle, TRIGGER } from "./tabs";

const StyleContext = createContext<TabsStyle>("line");
export const Tabs = TabsPrimitive.Root;
/**
 * Figma `Web / Tabs`: Line (2px `fg` underline on the selected tab) or Pill (selected tab on `bg` over `muted`).
 * Tabs draw no focus ring or tint: Radix focuses a tab on click too (so `:focus-visible` matches a mouse click), and
 * focus moves with the selection, so the selected tab's underline or pill already marks where the keyboard is.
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
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-small font-semibold whitespace-nowrap text-fg-muted transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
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
