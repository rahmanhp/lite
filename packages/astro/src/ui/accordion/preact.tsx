/** @jsxImportSource preact */
import { chevronDownStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Accordion as AccordionPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);

/** Figma `Web / Accordion`: items with a `line` bottom border; 52px trigger, chevron turns up when open. */
export function Accordion(props: ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}
export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn("border-b border-line", className)} {...props} />;
}
export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group flex min-h-13 flex-1 cursor-pointer items-center justify-between gap-2 py-3 text-left text-body font-medium text-fg",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownStrokeIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}
export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="text-small text-fg-muted" {...props}>
      <div className={cn("pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
