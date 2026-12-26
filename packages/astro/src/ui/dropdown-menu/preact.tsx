/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { DropdownMenu as MenuPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { menuItem, menuItemDanger, menuItemDisabled, menuLabel, menuPanel, menuSeparator, menuShortcut } from "../overlay-styles/overlay-styles";

export const DropdownMenu = MenuPrimitive.Root;
export const DropdownMenuTrigger = MenuPrimitive.Trigger;
export const DropdownMenuGroup = MenuPrimitive.Group;
/** Figma `Web / Dropdown Menu`: Material/Overlay panel of `Web / Menu Item` rows. */
export function DropdownMenuContent({
  className,
  sideOffset = 4,
  align = "start",
  ...props
}: ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        className={cn(menuPanel, className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}
export type DropdownMenuItemProps = ComponentProps<typeof MenuPrimitive.Item> & { tone?: "default" | "danger" };
export function DropdownMenuItem({ className, tone = "default", ...props }: DropdownMenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(menuItem, menuItemDisabled, tone === "danger" && menuItemDanger, className)}
      {...props}
    />
  );
}
export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn(menuLabel, className)} {...props} />;
}
export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn(menuSeparator, className)} {...props} />;
}
export function DropdownMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return <span aria-hidden="true" className={cn(menuShortcut, className)} {...props} />;
}
