import { CancelStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Named } from "@/lib/named";
import { EdgePanel, OpenRoot, useOpen, type SheetSide } from "@/lib/overlay";
import { Box, type BoxProps } from "./box";
import { DialogClose, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";
import { IconButton } from "./icon-button";

/** A panel from an edge of the screen, from the bottom unless `side` says otherwise. People can drag it away. */
export const Sheet = OpenRoot;
export const SheetTrigger = DialogTrigger;
export const SheetClose = DialogClose;
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;

export type SheetContentProps = {
  side?: SheetSide;
  closeLabel?: string;
  "aria-label"?: string;
  /** Turn it off when the content scrolls by itself, such as a FlatList. */
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function SheetContent({ side = "bottom", closeLabel, children, ...props }: SheetContentProps) {
  const { open, setOpen } = useOpen("SheetContent");
  const close = () => setOpen(false);
  return (
    <Named>
      {(name) => (
        <EdgePanel open={open} onClose={close} side={side} {...props} label={props["aria-label"] ?? name}>
          {children}
          {closeLabel && (
            <IconButton size="sm" aria-label={closeLabel} color="fgMuted" onPress={close} style={{ position: "absolute", top: side === "bottom" ? 0 : 16, right: 16 }}>
              <CancelStrokeIcon />
            </IconButton>
          )}
        </EdgePanel>
      )}
    </Named>
  );
}

export const SheetHeader = (props: BoxProps) => <Box gap={1} pr={10} {...props} />;
export const SheetFooter = (props: BoxProps) => <Box row justify="end" gap={2} {...props} />;
