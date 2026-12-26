/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { iconButtonVariants } from "./icon-button";

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> &
  VariantProps<typeof iconButtonVariants> & {
    /** Required: an icon-only button needs a name for screen readers (also used as its tooltip text). */
    "aria-label": string;
    asChild?: boolean;
  };
export function IconButton({ className, variant, size, asChild = false, type, ...props }: IconButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="icon-button"
      type={asChild ? type : (type ?? "button")}
      className={cn(iconButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
