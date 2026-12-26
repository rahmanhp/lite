/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { createContext, use } from "preact/compat";
import { cn } from "@/lib/cn";
import { ToggleGroup as ToggleGroupPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { toggleGroupItemVariants, toggleGroupVariants } from "./toggle-group";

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
