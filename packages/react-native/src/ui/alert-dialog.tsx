import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Named } from "@/lib/named";
import { CenterPanel, OpenRoot, useOpen } from "@/lib/overlay";
import { Button, type ButtonProps } from "./button";
import { DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "./dialog";

/** A dialog that needs an answer: a tap outside does nothing. */
export const AlertDialog = OpenRoot;
export const AlertDialogTrigger = DialogTrigger;
export const AlertDialogTitle = DialogTitle;
export const AlertDialogDescription = DialogDescription;
export const AlertDialogFooter = DialogFooter;

export function AlertDialogContent({ children, style, ...props }: { "aria-label"?: string; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { open } = useOpen("AlertDialogContent");
  return (
    <Named>
      {(name) => (
        <CenterPanel open={open} alert label={props["aria-label"] ?? name} maxWidth={400} style={[{ gap: 12 }, style]}>
          {children}
        </CenterPanel>
      )}
    </Named>
  );
}

/** Closes the dialog after its `onPress`, unless that calls `event.preventDefault()`. */
function Answer({ onPress, ...props }: ButtonProps) {
  const { setOpen } = useOpen("The buttons of an alert dialog");
  return (
    <Button
      size="sm"
      onPress={(event) => {
        onPress?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
      {...props}
    />
  );
}

/** The confirming button: Primary, or Danger with `tone="destructive"`. */
export const AlertDialogAction = ({ tone = "default", ...props }: ButtonProps & { tone?: "default" | "destructive" }) => (
  <Answer variant={tone === "destructive" ? "danger" : "primary"} {...props} />
);
export const AlertDialogCancel = (props: ButtonProps) => <Answer variant="secondary" {...props} />;
