"use client";

import { Dialog as DrawerPrimitive } from "radix-ui";
import { type ComponentProps, type MouseEvent, type ReactNode, useEffect } from "react";
import { cn } from "@/lib/cn";

export const NavDrawerTrigger = DrawerPrimitive.Trigger;

/** Same edge as the `wide` variant in globals.css: above it the docs sidebar sits inline. */
const WIDE = "(width > 64rem)";

export type NavDrawerProps = Omit<ComponentProps<typeof DrawerPrimitive.Content>, "title"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Accessible name of the drawer (read by screen readers, not shown). */
  title: string;
  /** Rendered next to the content (usually the header's menu button), so it stays outside the drawer. */
  trigger?: ReactNode;
  /** Close when the window grows past 1024px, where the sidebar is inline again. On by default. */
  closeWhenWide?: boolean;
};

/**
 * Figma `Menu open` frames. Up to 1024px the docs sidebar slides in from the left under the 64px header, over a plain
 * scrim (no blur). Modal: page scroll is locked and focus is trapped. Closes on Escape, a tap outside, a link inside
 * (a new page) or when the window grows past 1024px.
 */
export function NavDrawer({
  open,
  onOpenChange,
  title,
  trigger,
  closeWhenWide = true,
  className,
  children,
  onClick,
  ...props
}: NavDrawerProps) {
  useEffect(() => {
    if (!open || !closeWhenWide) return;
    const wide = window.matchMedia(WIDE);
    const close = () => wide.matches && onOpenChange(false);
    close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [open, closeWhenWide, onOpenChange]);

  const closeOnLink = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if ((event.target as HTMLElement).closest("a[href]")) onOpenChange(false);
  };

  return (
    <DrawerPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger}
      <DrawerPrimitive.Portal>
        <DrawerPrimitive.Overlay
          data-slot="nav-drawer-overlay"
          className="fixed inset-x-0 top-16 bottom-0 z-40 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out"
        />
        <DrawerPrimitive.Content
          data-slot="nav-drawer"
          aria-describedby={undefined}
          onClick={closeOnLink}
          className={cn(
            "fixed top-16 bottom-0 left-0 z-40 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-y-auto overscroll-contain border-r border-line bg-bg text-fg shadow-lg outline-none data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
            className,
          )}
          {...props}
        >
          <DrawerPrimitive.Title className="sr-only">{title}</DrawerPrimitive.Title>
          {children}
        </DrawerPrimitive.Content>
      </DrawerPrimitive.Portal>
    </DrawerPrimitive.Root>
  );
}
