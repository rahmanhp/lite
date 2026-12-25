import { content } from "@/lib/content";
import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { MenuLabel, menuPanel, MenuRow, MenuSeparator, type MenuRowProps } from "@/lib/menu";
import { Anchored, OpenRoot, useOpen, type AnchoredProps } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { Trigger, type TriggerProps } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";

/** A list of actions next to the button that opens it. */
export const DropdownMenu = OpenRoot;
export const DropdownMenuLabel = MenuLabel;
export const DropdownMenuSeparator = MenuSeparator;
export const DropdownMenuGroup = (props: BoxProps) => <Box role="group" {...props} />;

export function DropdownMenuTrigger(props: TriggerProps) {
  const { open, setOpen, anchor } = useOpen("DropdownMenuTrigger");
  return <Trigger anchor={anchor} expanded={open} onPress={() => setOpen(true)} {...props} />;
}

export type DropdownMenuContentProps = Pick<AnchoredProps, "align" | "sideOffset" | "width"> & { "aria-label"?: string; style?: StyleProp<ViewStyle>; children: ReactNode };

export function DropdownMenuContent({ style, ...props }: DropdownMenuContentProps) {
  const { open, setOpen, anchor } = useOpen("DropdownMenuContent");
  return <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} role="menu" label={props["aria-label"]} style={[menuPanel, style]} {...props} />;
}

export type DropdownMenuItemProps = MenuRowProps & {
  /** Called when the item is chosen, after which the menu closes. */
  onSelect?: () => void;
};

export function DropdownMenuItem({ onSelect, onPress, ...props }: DropdownMenuItemProps) {
  const { setOpen } = useOpen("DropdownMenuItem");
  return (
    <MenuRow
      onPress={(event) => {
        setOpen(false);
        onPress?.(event);
        onSelect?.();
      }}
      {...props}
    />
  );
}

/** Quiet text at the end of an item, such as a count. */
export function DropdownMenuShortcut({ children }: { children: ReactNode }) {
  const colors = useColors();
  return <Box style={{ marginStart: "auto" }}>{content(children, { variant: "small" }, colors.fgMuted)}</Box>;
}
