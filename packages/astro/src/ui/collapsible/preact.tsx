/** @jsxImportSource preact */
import { chevronDownStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Collapsible as CollapsiblePrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);

/** Figma `Web / Collapsible`: a text trigger with a chevron, content below with an 8px gap. */
export function Collapsible({ className, ...props }: ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" className={cn("flex flex-col gap-2", className)} {...props} />;
}
export function CollapsibleTrigger({ className, children, ...props }: ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-small font-semibold text-fg",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownStrokeIcon
        aria-hidden="true"
        className="size-3.5 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"
      />
    </CollapsiblePrimitive.Trigger>
  );
}
export function CollapsibleContent(props: ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return <CollapsiblePrimitive.Content data-slot="collapsible-content" {...props} />;
}
