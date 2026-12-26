/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { linkVariants } from "./link";

export type LinkProps = ComponentProps<"a"> &
  VariantProps<typeof linkVariants> & {
    /** Render the child (for example Next.js `<Link>`) with the link styles. */
    asChild?: boolean;
  };
export function Link({ className, tone, asChild = false, ...props }: LinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return <Comp data-slot="link" className={cn(linkVariants({ tone }), className)} {...props} />;
}
