/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { buttonVariants } from "./button";

export type ButtonProps = ComponentProps<"button"> &
  Omit<VariantProps<typeof buttonVariants>, "loading"> & {
    /** Render the child element (a link, for example) with the button's styles instead of a `<button>`. */
    asChild?: boolean;
    /** Shows a turning ring in place of the label and takes no clicks, while the action runs. */
    loading?: boolean;
  };
export function Button({ className, variant, size, asChild = false, loading = false, disabled, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ variant, size, loading }), className)}
      // A link with `asChild` has no `disabled`, so it gets `aria-disabled`.
      aria-busy={loading || undefined}
      aria-disabled={(asChild && loading) || undefined}
      disabled={(!asChild && loading) || disabled}
      {...props}
    />
  );
}
