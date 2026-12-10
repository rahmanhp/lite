"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { createContext, use, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Figma `Web / Button Group`: joined segments in one `line` border with dividers; the active one on `muted`. */
const buttonGroupVariants = cva(
  "inline-flex items-stretch divide-x divide-line overflow-hidden rounded-md border border-line bg-bg",
  {
    variants: { size: { sm: "h-8", md: "h-9", lg: "h-11" } },
    defaultVariants: { size: "md" },
  },
);

const buttonGroupItemVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap text-fg transition-colors hover:bg-surface focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-muted aria-[current]:bg-muted [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: { size: { sm: "px-3 text-small", md: "px-4 text-small", lg: "px-5 text-body" } },
    defaultVariants: { size: "md" },
  },
);

type Size = VariantProps<typeof buttonGroupVariants>["size"];
const SizeContext = createContext<Size>("md");

export type ButtonGroupProps = ComponentProps<"div"> & { size?: Size };

/** A row of related actions. Give it an `aria-label`; mark the active item with `aria-pressed`. */
export function ButtonGroup({ className, size = "md", ...props }: ButtonGroupProps) {
  return (
    <SizeContext value={size}>
      <div role="group" data-slot="button-group" className={cn(buttonGroupVariants({ size }), className)} {...props} />
    </SizeContext>
  );
}

export function ButtonGroupItem({ className, type = "button", ...props }: ComponentProps<"button">) {
  const size = use(SizeContext);
  return (
    <button data-slot="button-group-item" type={type} className={cn(buttonGroupItemVariants({ size }), className)} {...props} />
  );
}
