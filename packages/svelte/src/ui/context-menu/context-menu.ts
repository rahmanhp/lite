import { ContextMenu as MenuPrimitive } from "bits-ui";

export const ContextMenu: typeof MenuPrimitive.Root = MenuPrimitive.Root;

export const ContextMenuTrigger: typeof MenuPrimitive.Trigger = MenuPrimitive.Trigger;

export const ContextMenuGroup: typeof MenuPrimitive.Group = MenuPrimitive.Group;

export type ContextMenuItemProps = MenuPrimitive.ItemProps & {
  tone?: "default" | "danger";
};
