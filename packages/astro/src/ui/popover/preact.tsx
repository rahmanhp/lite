/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { Popover as PopoverPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { floatingPanel } from "../overlay-styles/overlay-styles";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;
/** Figma `Web / Popover`: a Material/Overlay panel 8px from its trigger, padding 16, gap 12. */
export function PopoverContent({
  className,
  sideOffset = 8,
  align = "start",
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        sideOffset={sideOffset}
        align={align}
        className={cn(floatingPanel, "flex w-65 flex-col gap-3 p-4", className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
