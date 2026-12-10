"use client";

import { Command as CommandPrimitive } from "cmdk";
import { MagnifyingIcon } from "lite-icons-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { menuItem, menuSeparator } from "./overlay-styles";

/** Figma `Web / Command`: search field over grouped results (Results or Empty); filters as you type. */
export function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-lg border border-line bg-material-overlay text-fg shadow-md backdrop-blur-overlay",
        className,
      )}
      {...props}
    />
  );
}

/** The 48px search row; give it an `aria-label` or a visible label. */
export function CommandInput({ className, ...props }: ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input" className="flex h-12 items-center gap-2.5 border-b border-line px-4">
      <MagnifyingIcon aria-hidden="true" className="size-4.5 shrink-0 text-fg-muted" />
      <CommandPrimitive.Input
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-body outline-none placeholder:text-fg-subtle",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("max-h-75 overflow-y-auto bg-bg px-1 pt-1 pb-2", className)}
      {...props}
    />
  );
}

export function CommandEmpty({ className, ...props }: ComponentProps<typeof CommandPrimitive.Empty>) {
  return <CommandPrimitive.Empty className={cn("py-8 text-center text-small text-fg-muted", className)} {...props} />;
}

/** A group with its Caption label (`heading`). */
export function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      className={cn(
        "flex flex-col gap-0.5 [&_[cmdk-group-heading]]:flex [&_[cmdk-group-heading]]:h-7 [&_[cmdk-group-heading]]:items-center [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}

export function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(menuItem, "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50", className)}
      {...props}
    />
  );
}

/** Decorative: a listbox may only hold options and groups, so the line is hidden from assistive tech. */
export function CommandSeparator({ className, ...props }: ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      role="none"
      aria-hidden="true"
      className={cn(menuSeparator, "mx-0 my-1", className)}
      {...props}
    />
  );
}

export function CommandShortcut({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden="true" className={cn("ml-auto pl-4 text-caption text-fg-muted", className)} {...props} />;
}
