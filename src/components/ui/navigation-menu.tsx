"use client";

import { ChevronDownStrokeIcon } from "@liteds/icons-react";
import { NavigationMenu as NavPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { floatingPanel } from "./overlay-styles";

/** Figma `Web / Navigation Menu`: 36px top-level items; menus open in a Material/Overlay panel below. */
export function NavigationMenu({ className, children, ...props }: ComponentProps<typeof NavPrimitive.Root>) {
  return (
    <NavPrimitive.Root data-slot="navigation-menu" className={cn("relative flex", className)} {...props}>
      {children}
      <div className="absolute top-full left-0 z-50 pt-2">
        <NavPrimitive.Viewport
          className={cn(
            floatingPanel,
            "h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) overflow-hidden transition-[width,height]",
          )}
        />
      </div>
    </NavPrimitive.Root>
  );
}

export function NavigationMenuList({ className, ...props }: ComponentProps<typeof NavPrimitive.List>) {
  return <NavPrimitive.List data-slot="navigation-menu-list" className={cn("flex items-center gap-1", className)} {...props} />;
}

export const NavigationMenuItem = NavPrimitive.Item;

const itemClass =
  "inline-flex h-9 cursor-pointer items-center gap-1 rounded-md px-3 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:text-fg data-[state=open]:text-fg";

export function NavigationMenuTrigger({ className, children, ...props }: ComponentProps<typeof NavPrimitive.Trigger>) {
  return (
    <NavPrimitive.Trigger data-slot="navigation-menu-trigger" className={cn(itemClass, "group", className)} {...props}>
      {children}
      <ChevronDownStrokeIcon aria-hidden="true" className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
    </NavPrimitive.Trigger>
  );
}

export function NavigationMenuContent({ className, ...props }: ComponentProps<typeof NavPrimitive.Content>) {
  return <NavPrimitive.Content data-slot="navigation-menu-content" className={cn("w-max p-2", className)} {...props} />;
}

/** A top-level link (set `active` for the current section) or, inside content, a card link. */
export function NavigationMenuLink({ className, ...props }: ComponentProps<typeof NavPrimitive.Link>) {
  return (
    <NavPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(itemClass, "data-[active]:text-fg", className)}
      {...props}
    />
  );
}

/** A link inside an open menu: title and a muted description. */
export function NavigationMenuCard({
  className,
  title,
  description,
  ...props
}: Omit<ComponentProps<typeof NavPrimitive.Link>, "title"> & { title: string; description?: string }) {
  return (
    <NavPrimitive.Link
      className={cn("flex w-56 flex-col gap-0.5 rounded-sm p-3 transition-colors hover:bg-muted", className)}
      {...props}
    >
      <span className="text-small font-semibold text-fg">{title}</span>
      {description && <span className="text-caption text-fg-muted">{description}</span>}
    </NavPrimitive.Link>
  );
}
