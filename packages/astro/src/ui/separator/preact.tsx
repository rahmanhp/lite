/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { Separator as SeparatorPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

/** Figma `Web / Separator`: a 1px `line`, Horizontal or Vertical. Decorative by default. */
export function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(
        "shrink-0 bg-line data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
}
/** Figma `Web / Separator`, Label: text such as "or" between two lines. */
export function SeparatorLabel({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="separator-label" className={cn("flex w-full items-center gap-3 text-caption text-fg-muted", className)} {...props}>
      <Separator className="flex-1" />
      {children}
      <Separator className="flex-1" />
    </div>
  );
}
