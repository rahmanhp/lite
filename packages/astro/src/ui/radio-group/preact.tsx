/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { RadioGroup as RadioGroupPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { radioVariants } from "./radio-group";

export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}
export type RadioGroupItemProps = ComponentProps<typeof RadioGroupPrimitive.Item> & VariantProps<typeof radioVariants>;
export function RadioGroupItem({ className, size, ...props }: RadioGroupItemProps) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn(radioVariants({ size }), className)} {...props}>
      <RadioGroupPrimitive.Indicator className="rounded-full bg-primary-fg" />
    </RadioGroupPrimitive.Item>
  );
}
