"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Figma `Web / Toggle Group`: a segmented control on `muted`, the selected option on `bg` with shadow sm.
 * sm 32, md 36, lg 44, 3px inset. Radius uses the nearest Lite tokens (lg outside, md inside).
 */
const toggleGroupVariants = cva("inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.75", {
  variants: { size: { sm: "h-8", md: "h-9", lg: "h-11" } },
  defaultVariants: { size: "md" },
});

const toggleGroupItemVariants = cva(
  "inline-flex h-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap text-fg-muted transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-bg data-[state=on]:text-fg data-[state=on]:shadow-sm [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: { size: { sm: "px-2 text-small", md: "px-3 text-small", lg: "px-4 text-body" } },
    defaultVariants: { size: "md" },
  },
);

type Size = VariantProps<typeof toggleGroupVariants>["size"];
const SizeContext = createContext<Size>("md");

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive.Root> & { size?: Size };

export function ToggleGroup({ className, size = "md", ...props }: ToggleGroupProps) {
  return (
    <SizeContext value={size}>
      <ToggleGroupPrimitive.Root
        data-slot="toggle-group"
        className={cn(toggleGroupVariants({ size }), className)}
        {...props}
      />
    </SizeContext>
  );
}

export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const size = use(SizeContext);
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleGroupItemVariants({ size }), className)}
      {...props}
    />
  );
}
