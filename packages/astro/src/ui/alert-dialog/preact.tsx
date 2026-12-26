/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { AlertDialog as AlertDialogPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { buttonVariants } from "../button/button";
import { dialogVariants } from "../dialog/dialog";

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
/** Figma `Web / Alert Dialog`: a 400px dialog that needs an answer; no close button, Esc cancels. */
export function AlertDialogContent({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(dialogVariants({ size: "sm" }), "gap-3", className)}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}
export function AlertDialogTitle({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return <AlertDialogPrimitive.Title className={cn("text-h4", className)} {...props} />;
}
export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return <AlertDialogPrimitive.Description className={cn("text-small text-fg-muted", className)} {...props} />;
}
export function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", className)} {...props} />;
}
/** The confirming button: Primary, or Danger with `tone="destructive"`. */
export function AlertDialogAction({
  className,
  tone = "default",
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Action> & {
  tone?: "default" | "destructive";
}) {
  return (
    <AlertDialogPrimitive.Action
      className={cn(
        buttonVariants({
          variant: tone === "destructive" ? "danger" : "primary",
          size: "sm",
        }),
        className,
      )}
      {...props}
    />
  );
}
export function AlertDialogCancel({ className, ...props }: ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel
      className={cn(buttonVariants({ variant: "secondary", size: "sm" }), className)}
      {...props}
    />
  );
}
