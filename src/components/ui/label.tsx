"use client";

import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type LabelProps = ComponentProps<typeof LabelPrimitive.Root> & {
  /** Adds a `danger` asterisk (hidden from screen readers: mark the control `required` too). */
  required?: boolean;
  /** Muted text after the label, such as "(optional)". */
  hint?: ReactNode;
};

/** Figma `Web / Label`: Default, Required (`*` in `danger`), Optional (muted hint). Body/Small Medium. */
export function Label({ className, required, hint, children, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "inline-flex items-center gap-1 text-small font-medium text-fg select-none peer-disabled:opacity-50 group-data-[disabled=true]:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="text-danger">
          *
        </span>
      )}
      {hint && <span className="font-regular text-fg-muted">{hint}</span>}
    </LabelPrimitive.Root>
  );
}
