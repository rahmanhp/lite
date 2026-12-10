import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Figma `Web / Badge`: six variants, sm 20 (Caption) and md 24 (Body/Small), optional dot. */
export const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium whitespace-nowrap [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-fg",
        secondary: "bg-muted text-fg",
        outline: "border border-line-strong text-fg",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        danger: "bg-danger-subtle text-danger",
      },
      size: {
        sm: "h-5 px-2 text-caption [&_svg]:size-3",
        md: "h-6 px-2.5 text-small [&_svg]:size-3.5",
      },
    },
    defaultVariants: { variant: "default", size: "sm" },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** A 6px dot in the text color before the label. */
    dot?: boolean;
  };

export function Badge({ className, variant, size, dot, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
