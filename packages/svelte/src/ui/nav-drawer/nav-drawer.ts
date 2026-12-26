import { Dialog as DrawerPrimitive } from "bits-ui";
import type { RenderNode } from "@/lib/node";

export const NavDrawerTrigger = DrawerPrimitive.Trigger;

/** Same edge as the `wide` variant in globals.css: above it the docs sidebar sits inline. */
export const WIDE = "(width > 64rem)";

export type NavDrawerProps = Omit<DrawerPrimitive.ContentProps, "title"> & {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Accessible name of the drawer (read by screen readers, not shown). */
  title: string;
  /** Rendered next to the content (usually the header's menu button), so it stays outside the drawer. */
  trigger?: RenderNode;
  /** Close when the window grows past 1024px, where the sidebar is inline again. On by default. */
  closeWhenWide?: boolean;
};
