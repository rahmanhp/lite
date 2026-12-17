"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { CancelStrokeIcon, CheckCircleStrokeIcon, WarningStrokeIcon } from "@liteds/icons-react";
import { Toast as ToastPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "./button";

export const ToastProvider = ToastPrimitive.Provider;

/** Where toasts appear: bottom right (full width on mobile), newest on top. Needs a `label` for its region. */
export function ToastViewport({ className, ...props }: ComponentProps<typeof ToastPrimitive.Viewport>) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "fixed right-0 bottom-0 z-50 m-0 flex w-full list-none flex-col-reverse gap-2 p-4 outline-none sm:max-w-98",
        className,
      )}
      {...props}
    />
  );
}

/** Figma `Web / Toast`: Default, Success, Danger; `bg` card with `line` border and Elevation/lg. */
export const toastVariants = cva(
  "flex w-full items-start gap-3 rounded-lg border border-line bg-bg px-4 py-3 shadow-lg data-[state=closed]:animate-toast-out data-[state=open]:animate-toast-in data-[swipe=end]:animate-toast-out [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "",
        success: "[&>svg]:text-success",
        danger: "[&>svg]:text-danger",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

const ICONS = { default: null, success: CheckCircleStrokeIcon, danger: WarningStrokeIcon } as const;

export type ToastProps = ComponentProps<typeof ToastPrimitive.Root> & VariantProps<typeof toastVariants>;

export function Toast({ className, tone, children, ...props }: ToastProps) {
  const Icon = ICONS[tone ?? "default"];
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      type={tone === "danger" ? "foreground" : "background"}
      className={cn(toastVariants({ tone }), className)}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" />}
      {children}
    </ToastPrimitive.Root>
  );
}

/** Title and description column. */
export function ToastBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />;
}

export function ToastTitle({ className, ...props }: ComponentProps<typeof ToastPrimitive.Title>) {
  return <ToastPrimitive.Title className={cn("text-small font-semibold text-fg", className)} {...props} />;
}

export function ToastDescription({ className, ...props }: ComponentProps<typeof ToastPrimitive.Description>) {
  return <ToastPrimitive.Description className={cn("text-small text-fg-muted", className)} {...props} />;
}

/** A small Secondary button; `altText` says how to do the same without the toast. */
export function ToastAction({ className, ...props }: ComponentProps<typeof ToastPrimitive.Action>) {
  return (
    <ToastPrimitive.Action className={cn(buttonVariants({ variant: "secondary", size: "sm" }), className)} {...props} />
  );
}

/** The close (×) button; give it an `aria-label`. */
export function ToastClose({ className, ...props }: ComponentProps<typeof ToastPrimitive.Close>) {
  return (
    <ToastPrimitive.Close
      className={cn(
        "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      <CancelStrokeIcon aria-hidden="true" />
    </ToastPrimitive.Close>
  );
}
