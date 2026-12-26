/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

export type SidebarProps = ComponentProps<"nav"> & {
  /** Collapsed shows icons only (64px); labels stay for screen readers. */
  collapsed?: boolean;
};
/** Figma `Web / Sidebar`: `surface` panel with a `line` right border, 240px (Expanded) or 64px (Collapsed). */
export function Sidebar({ className, collapsed = false, ...props }: SidebarProps) {
  return (
    <nav
      data-slot="sidebar"
      data-collapsed={collapsed || undefined}
      className={cn(
        "group/sidebar flex h-full shrink-0 flex-col gap-0.5 border-r border-line bg-surface p-3 transition-[width]",
        collapsed ? "w-16" : "w-60",
        className,
      )}
      {...props}
    />
  );
}
export type SidebarItemProps = ComponentProps<"a"> & { asChild?: boolean; active?: boolean };
/** A 36px row with an 18px icon and a label; the current page is `muted` with `fg` text. */
export function SidebarItem({ className, asChild, active, children, ...props }: SidebarItemProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="sidebar-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:bg-muted aria-[current=page]:text-fg group-data-[collapsed]/sidebar:justify-center group-data-[collapsed]/sidebar:px-0 [&_svg]:size-4.5 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}
/** Wraps an item's text so it hides visually (not from screen readers) when the sidebar is collapsed. */
export function SidebarLabel({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-label"
      className={cn("truncate group-data-[collapsed]/sidebar:sr-only", className)}
      {...props}
    />
  );
}
