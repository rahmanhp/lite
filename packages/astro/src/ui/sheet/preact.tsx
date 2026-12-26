/** @jsxImportSource preact */
import { cancelStrokeIcon } from "@liteds/icons";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Dialog as SheetPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { DialogOverlay } from "../dialog/preact";
import { iconButtonVariants } from "../icon-button/icon-button";
import { sheetVariants } from "./sheet";

const CancelStrokeIcon = createIcon(cancelStrokeIcon);

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;
export type SheetContentProps = ComponentProps<typeof SheetPrimitive.Content> &
  VariantProps<typeof sheetVariants> & {
    /** Accessible name of the close (×) button; leave out to hide the button. */
    closeLabel?: string;
  };
export function SheetContent({ className, side, closeLabel, children, ...props }: SheetContentProps) {
  return (
    <SheetPrimitive.Portal>
      <DialogOverlay />
      <SheetPrimitive.Content data-slot="sheet-content" className={cn(sheetVariants({ side }), className)} {...props}>
        {side === "bottom" && (
          <div aria-hidden="true" className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line-strong" />
        )}
        {children}
        {closeLabel && (
          <SheetPrimitive.Close
            aria-label={closeLabel}
            className={cn(
              iconButtonVariants({ variant: "ghost", size: "sm" }),
              "absolute right-6",
              side === "bottom" ? "top-7" : "top-6",
            )}
          >
            <CancelStrokeIcon aria-hidden="true" />
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
export function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex min-h-8 flex-col gap-2 pr-10", className)} {...props} />;
}
export function SheetTitle({ className, ...props }: ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn("text-h4", className)} {...props} />;
}
export function SheetDescription({ className, ...props }: ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description className={cn("text-small text-fg-muted", className)} {...props} />;
}
/** Actions pinned to the bottom of the sheet. */
export function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex justify-end gap-2", className)} {...props} />;
}
