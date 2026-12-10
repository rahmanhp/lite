import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Figma `Web / Kbd`: `surface` key with a `line` border (2px at the bottom), mono text; sm 20, md 24. */
export const kbdVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-sm border border-b-2 border-line bg-surface px-1.5 font-mono text-code text-fg-muted",
  {
    variants: {
      size: {
        sm: "h-5",
        md: "h-6",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export type KbdProps = ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>;

export function Kbd({ className, size, ...props }: KbdProps) {
  return <kbd data-slot="kbd" className={cn(kbdVariants({ size }), className)} {...props} />;
}
