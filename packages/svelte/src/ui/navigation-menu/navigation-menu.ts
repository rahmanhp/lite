import { NavigationMenu as NavPrimitive } from "bits-ui";

export const NavigationMenuItem = NavPrimitive.Item;

export const itemClass =
  "inline-flex h-9 cursor-pointer items-center gap-1 rounded-md px-3 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:text-fg data-[state=open]:text-fg";
