import { CancelStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Named, useTitle } from "@/lib/named";
import { CenterPanel, OpenRoot, useOpen } from "@/lib/overlay";
import { Trigger, type TriggerProps } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Text, type TextProps } from "./text";

/** A question or a short task over the page. Keeps whether it is open itself, or takes `open` and `onOpenChange`. */
export const Dialog = OpenRoot;

export function DialogTrigger(props: TriggerProps) {
  const { open, setOpen } = useOpen("DialogTrigger");
  return <Trigger expanded={open} onPress={() => setOpen(true)} {...props} />;
}

export function DialogClose(props: TriggerProps) {
  const { setOpen } = useOpen("DialogClose");
  return <Trigger onPress={() => setOpen(false)} {...props} />;
}

const WIDTHS = { sm: 400, md: 480, lg: 640 } as const;
export type DialogContentProps = {
  size?: keyof typeof WIDTHS;
  /** The name of the close button; leave it out to hide the button. */
  closeLabel?: string;
  /** The name of the dialog, when it has no DialogTitle. */
  "aria-label"?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

export function DialogContent({ size = "sm", closeLabel, children, style, ...props }: DialogContentProps) {
  const { open, setOpen } = useOpen("DialogContent");
  const close = () => setOpen(false);
  return (
    <Named>
      {(name) => (
        <CenterPanel open={open} onClose={close} label={props["aria-label"] ?? name} maxWidth={WIDTHS[size]} style={style}>
          {children}
          {closeLabel && (
            <IconButton size="sm" aria-label={closeLabel} color="fgMuted" onPress={close} style={{ position: "absolute", top: 16, right: 16 }}>
              <CancelStrokeIcon />
            </IconButton>
          )}
        </CenterPanel>
      )}
    </Named>
  );
}

/** The title and the description; leaves room for the close button. */
export const DialogHeader = (props: BoxProps) => <Box gap={2} pr={10} {...props} />;

export function DialogTitle(props: TextProps) {
  useTitle(props.children);
  return <Text variant="h4" {...props} />;
}

export const DialogDescription = (props: TextProps) => <Text variant="small" color="fgMuted" {...props} />;
/** The actions, at the end. */
export const DialogFooter = (props: BoxProps) => <Box row wrap justify="end" gap={2} {...props} />;
