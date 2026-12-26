import { DropdownMenu as MenuPrimitive } from "bits-ui";

export const DropdownMenu: typeof MenuPrimitive.Root = MenuPrimitive.Root;

export const DropdownMenuTrigger: typeof MenuPrimitive.Trigger = MenuPrimitive.Trigger;

export const DropdownMenuGroup: typeof MenuPrimitive.Group = MenuPrimitive.Group;

export type DropdownMenuItemProps = MenuPrimitive.ItemProps & { tone?: "default" | "danger" };
