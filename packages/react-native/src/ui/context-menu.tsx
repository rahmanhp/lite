import { useOpen } from "@/lib/overlay";
import type { ComponentRef, Ref } from "react";
import type { View } from "react-native";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut } from "./dropdown-menu";
import { Pressable, type PressableProps } from "./pressable";

/** The actions of a thing, opened with a long press on it. Offer them in another place too: people can't see a long press. */
export const ContextMenu = DropdownMenu;
export const ContextMenuContent = DropdownMenuContent;
export const ContextMenuGroup = DropdownMenuGroup;
export const ContextMenuItem = DropdownMenuItem;
export const ContextMenuLabel = DropdownMenuLabel;
export const ContextMenuSeparator = DropdownMenuSeparator;
export const ContextMenuShortcut = DropdownMenuShortcut;

/** The part to press long. Screen readers get "open menu" among its actions. */
export function ContextMenuTrigger({ onLongPress, menuLabel = "Open menu", ...props }: PressableProps & { menuLabel?: string }) {
  const { setOpen, anchor } = useOpen("ContextMenuTrigger");
  return (
    <Pressable
      ref={anchor as Ref<ComponentRef<typeof View>>}
      onLongPress={(event) => {
        onLongPress?.(event);
        setOpen(true);
      }}
      accessibilityActions={[{ name: "longpress", label: menuLabel }]}
      onAccessibilityAction={() => setOpen(true)}
      {...props}
    />
  );
}
