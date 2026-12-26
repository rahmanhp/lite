/** @jsxImportSource preact */
import { cancelStrokeIcon } from "@liteds/icons";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Dialog as DialogPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { iconButtonVariants } from "../icon-button/icon-button";
import { dialogVariants } from "./dialog";

const CancelStrokeIcon = createIcon(cancelStrokeIcon);

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;
/** Figma Material/Scrim: `material-scrim` behind every modal, with no blur (blur is only for sticky bars). */
export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out",
        className,
      )}
      {...props}
    />
  );
}
export type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof dialogVariants> & {
    /** Accessible name of the close (×) button; leave out to hide the button. */
    closeLabel?: string;
  };
export function DialogContent({ className, size, closeLabel, children, ...props }: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogVariants({ size }), className)}
        {...props}
      >
        {children}
        {closeLabel && (
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className={cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute top-6 right-6")}
          >
            <CancelStrokeIcon aria-hidden="true" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}
/** Title row; leaves room for the close button. */
export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex min-h-8 flex-col gap-2 pr-10", className)} {...props} />;
}
export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-h4", className)} {...props} />;
}
export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-small text-fg-muted", className)}
      {...props}
    />
  );
}
/** Actions at the end, stacked on small screens. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}
