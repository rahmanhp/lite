/** @jsxImportSource preact */
import { checkStrokeIcon, minusStrokeIcon } from "@liteds/icons";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Checkbox as CheckboxPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { checkboxVariants } from "./checkbox";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const MinusStrokeIcon = createIcon(minusStrokeIcon);

export type CheckboxProps = ComponentProps<typeof CheckboxPrimitive.Root> & VariantProps<typeof checkboxVariants>;
export function Checkbox({ className, size, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" className={cn(checkboxVariants({ size }), className)} {...props}>
      <CheckboxPrimitive.Indicator className="group flex items-center justify-center">
        <CheckStrokeIcon aria-hidden="true" className="group-data-[state=indeterminate]:hidden" />
        <MinusStrokeIcon aria-hidden="true" className="hidden group-data-[state=indeterminate]:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
