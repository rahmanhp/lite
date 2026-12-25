import type { ReactNode } from "react";
import { Collapse } from "@/lib/collapse";
import { content } from "@/lib/content";
import { OpenRoot, useOpen, type OpenProps } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";

export type CollapsibleProps = BoxProps & OpenProps;

/** One part that opens and closes. For a list of them, use an Accordion. */
export function Collapsible({ open, defaultOpen, onOpenChange, ...props }: CollapsibleProps) {
  return (
    <OpenRoot open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Box gap={2} {...props} />
    </OpenRoot>
  );
}

export function CollapsibleTrigger({ children, ...props }: PressableProps & { children: ReactNode }) {
  const { open, setOpen } = useOpen("CollapsibleTrigger");
  const colors = useColors();
  return (
    <Pressable row align="center" self="start" gap={1.5} aria-expanded={open} hitSlop={12} onPress={() => setOpen(!open)} {...props}>
      {content(children, { variant: "small", weight: "semibold" }, colors.fg)}
      <TurningChevron open={open} />
    </Pressable>
  );
}

export function CollapsibleContent(props: BoxProps) {
  return (
    <Collapse open={useOpen("CollapsibleContent").open}>
      <Box {...props} />
    </Collapse>
  );
}
