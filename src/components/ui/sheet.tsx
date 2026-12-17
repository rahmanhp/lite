"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { CancelStrokeIcon } from "@liteds/icons-react";
import { Dialog as SheetPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { DialogOverlay } from "./dialog";
import { iconButtonVariants } from "./icon-button";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;

/** Figma `Web / Sheet`: Right (360 wide, full height) or Bottom (rounded top with a grabber). */
export const sheetVariants = cva(
  "fixed z-50 flex flex-col gap-4 overflow-y-auto bg-bg text-fg shadow-lg outline-none",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 h-full w-[calc(100%-3rem)] max-w-90 border-l border-line p-6 data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t border-line px-6 pt-3 pb-6 data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
      },
    },
    defaultVariants: { side: "right" },
  },
);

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
