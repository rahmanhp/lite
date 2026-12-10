"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

/** Figma `Web / Radio`: Off (`line-strong` ring), On (`primary` with a `primary-fg` dot); 14, 16, 20. */
export const radioVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-bg transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger data-[state=checked]:border-primary data-[state=checked]:bg-primary",
  {
    variants: {
      size: {
        sm: "size-3.5 [&_span]:size-1.5",
        md: "size-4 [&_span]:size-1.5",
        lg: "size-5 [&_span]:size-2",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type RadioGroupItemProps = ComponentProps<typeof RadioGroupPrimitive.Item> & VariantProps<typeof radioVariants>;

export function RadioGroupItem({ className, size, ...props }: RadioGroupItemProps) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn(radioVariants({ size }), className)} {...props}>
      <RadioGroupPrimitive.Indicator className="rounded-full bg-primary-fg" />
    </RadioGroupPrimitive.Item>
  );
}
