/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { kbdVariants } from "./kbd";

export type KbdProps = ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>;
export function Kbd({ className, size, ...props }: KbdProps) {
  return <kbd data-slot="kbd" className={cn(kbdVariants({ size }), className)} {...props} />;
}
