/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Toggle as TogglePrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { toggleVariants } from "./toggle";

export type ToggleProps = ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>;
export function Toggle({ className, size, ...props }: ToggleProps) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ size }), className)} {...props} />;
}
