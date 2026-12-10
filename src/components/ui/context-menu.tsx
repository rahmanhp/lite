"use client";

import { ContextMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import {
  menuItem,
  menuItemDanger,
  menuItemDisabled,
  menuLabel,
  menuPanel,
  menuSeparator,
  menuShortcut,
} from "./overlay-styles";

export const ContextMenu = MenuPrimitive.Root;
export const ContextMenuTrigger = MenuPrimitive.Trigger;
export const ContextMenuGroup = MenuPrimitive.Group;

/** Figma `Web / Context Menu`: the Dropdown Menu panel, opened with right-click or a long press. */
export function ContextMenuContent({ className, ...props }: ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="context-menu-content"
        className={cn(menuPanel, "min-w-60", className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export type ContextMenuItemProps = ComponentProps<typeof MenuPrimitive.Item> & {
  tone?: "default" | "danger";
};

export function ContextMenuItem({ className, tone = "default", ...props }: ContextMenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="context-menu-item"
      className={cn(menuItem, menuItemDisabled, tone === "danger" && menuItemDanger, className)}
      {...props}
    />
  );
}

export function ContextMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn(menuLabel, className)} {...props} />;
}

export function ContextMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn(menuSeparator, className)} {...props} />;
}

export function ContextMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden="true" className={cn(menuShortcut, className)} {...props} />;
}
