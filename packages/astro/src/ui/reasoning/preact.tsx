/** @jsxImportSource preact */
import { brainStrokeIcon, chevronDownStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { Collapsible as CollapsiblePrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { Spinner } from "../spinner/preact";
import { LABELS } from "./reasoning";

const BrainStrokeIcon = createIcon(brainStrokeIcon);
const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);

export type ReasoningProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Root>, "defaultOpen" | "children"> & {
  status?: "thinking" | "done";
  /** Time shown in the label once it is done. */
  seconds?: number;
  /** Open while it thinks. It closes by itself when it is done, unless the person used the header. */
  defaultOpen?: boolean;
  labels?: Partial<typeof LABELS>;
  /** A summary of the steps, one element per step. Without it the header is plain text. */
  children?: Content;
};
/**
 * Figma `Web / Reasoning`: a quiet header (28px) that says the assistant is thinking, then how long it took, and opens
 * the steps next to a 2px line. Closed by default, so the reply comes first.
 */
export function Reasoning({
  status = "done",
  seconds,
  open,
  onOpenChange,
  defaultOpen = false,
  labels,
  className,
  children,
  ...props
}: ReasoningProps) {
  const l = { ...LABELS, ...labels };
  const thinking = status === "thinking";
  const [choice, setChoice] = useState<boolean | null>(null);
  const isOpen = open ?? choice ?? (thinking && defaultOpen);
  const header = (
    <>
      {thinking ? <Spinner size={16} /> : <BrainStrokeIcon aria-hidden="true" className="size-4 shrink-0" />}
      {thinking ? l.thinking : l.done(seconds)}
    </>
  );
  const row = "flex min-h-7 w-fit items-center gap-2 rounded-sm text-left text-small text-fg-muted";
  return (
    <CollapsiblePrimitive.Root
      data-slot="reasoning"
      data-status={status}
      open={isOpen}
      onOpenChange={(next) => {
        setChoice(next);
        onOpenChange?.(next);
      }}
      className={cn("w-full", className)}
      {...props}
    >
      {children ? (
        <CollapsiblePrimitive.Trigger className={cn(row, "group cursor-pointer transition-colors hover:text-fg")}>
          {header}
          <ChevronDownStrokeIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
          />
        </CollapsiblePrimitive.Trigger>
      ) : (
        <div className={row}>{header}</div>
      )}
      {/* The steps are never read out loud while they are written; only the start is announced. */}
      <span role="status" className="sr-only">
        {thinking ? l.thinking : ""}
      </span>
      <CollapsiblePrimitive.Content className="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
        <div className="mt-2 flex flex-col gap-2.5 border-l-2 border-line pl-4 text-small text-fg-muted">{children}</div>
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  );
}
