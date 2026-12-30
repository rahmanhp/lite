import type { ComponentProps } from "svelte";
import type { RenderNode } from "@/lib/node";
import type { ButtonProps } from "../button";
import { DropdownMenuContent } from "../dropdown-menu";

export const LABELS = { more: "More options" };

export const WIDTHS = { sm: "w-8", md: "w-9", lg: "w-11" } as const;

export type SplitButtonProps = Omit<ButtonProps, "asChild" | "variant"> & {
  variant?: "primary" | "secondary" | "danger";
  /** The other ways to do it: Dropdown Menu items. */
  menu: RenderNode;
  /** Which side of the button the menu lines up with. */
  align?: ComponentProps<typeof DropdownMenuContent>["align"];
  /** Whether the menu is open; `bind:open` follows it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<typeof LABELS>;
};
