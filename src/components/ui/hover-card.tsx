"use client";

import { HoverCard as HoverCardPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const HoverCard = HoverCardPrimitive.Root;
export const HoverCardTrigger = HoverCardPrimitive.Trigger;

/** Figma `Web / Hover Card`: a 300px `bg` card with `line` border and Elevation/md; extra detail, never essential. */
export function HoverCardContent({
  className,
  sideOffset = 8,
  ...props
}: ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 flex w-75 flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-fg shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
          className,
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  );
}
