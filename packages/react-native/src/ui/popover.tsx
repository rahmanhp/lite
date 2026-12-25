import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Anchored, OpenRoot, useOpen, type AnchoredProps } from "@/lib/overlay";
import { Trigger, type TriggerProps } from "@/lib/trigger";
import { DialogClose } from "./dialog";

/** A small panel next to the button that opens it. */
export const Popover = OpenRoot;
export const PopoverClose = DialogClose;

export function PopoverTrigger(props: TriggerProps) {
  const { open, setOpen, anchor } = useOpen("PopoverTrigger");
  return <Trigger anchor={anchor} expanded={open} onPress={() => setOpen(!open)} {...props} />;
}

export type PopoverContentProps = Pick<AnchoredProps, "align" | "sideOffset" | "matchWidth" | "width"> & { "aria-label"?: string; style?: StyleProp<ViewStyle>; children: ReactNode };

export function PopoverContent({ style, sideOffset = 8, width = 280, ...props }: PopoverContentProps) {
  const { open, setOpen, anchor } = useOpen("PopoverContent");
  return <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} sideOffset={sideOffset} width={width} label={props["aria-label"]} style={[{ padding: 16, gap: 12 }, style]} {...props} />;
}
