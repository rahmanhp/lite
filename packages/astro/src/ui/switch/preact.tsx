/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Switch as SwitchPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { switchVariants, THUMB } from "./switch";

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root> & VariantProps<typeof switchVariants>;
export function Switch({ className, size, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={cn(switchVariants({ size }), className)} {...props}>
      <SwitchPrimitive.Thumb className={cn(
          "pointer-events-none block rounded-full bg-primary-fg shadow-sm transition-transform",
          THUMB[size ?? "md"],
        )}
      />
    </SwitchPrimitive.Root>
  );
}
