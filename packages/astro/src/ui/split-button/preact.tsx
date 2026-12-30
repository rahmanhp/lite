/** @jsxImportSource preact */
import { chevronDownStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { Button, type ButtonProps } from "../button/preact";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../dropdown-menu/preact";
import { LABELS, WIDTHS } from "./split-button";

const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);

export type SplitButtonProps = Omit<ButtonProps, "asChild" | "variant"> & {
  variant?: "primary" | "secondary" | "danger";
  /** The other ways to do it: Dropdown Menu items. */
  menu: Content;
  /** Which side of the button the menu lines up with. */
  align?: ComponentProps<typeof DropdownMenuContent>["align"];
  /** Whether the menu is open. Leave it out and the button keeps track itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<typeof LABELS>;
};
/** The usual action in one press, and other ways to do it in a menu next to it. */
export function SplitButton({ variant = "primary", size, menu, align = "end", open, onOpenChange, labels, disabled, loading, className, ...props }: SplitButtonProps) {
  const l = { ...LABELS, ...labels };
  return (
    <div data-slot="split-button" className={cn("inline-flex", className)}>
      <Button variant={variant} size={size} disabled={disabled} loading={loading} className="rounded-r-none focus-visible:z-10" {...props} />
      <DropdownMenu open={open} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size={size}
            disabled={disabled || loading}
            aria-label={l.more}
            className={cn(
              "group/more rounded-l-none border-l px-0 focus-visible:z-10",
              variant !== "secondary" && "border-l-primary-fg/30",
              variant === "secondary" && "border-l-0 data-[state=open]:bg-muted",
              WIDTHS[size ?? "md"],
            )}
          >
            <ChevronDownStrokeIcon aria-hidden="true" className="transition-transform duration-(--duration-slow) group-data-[state=open]/more:rotate-180" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent collisionPadding={8} align={align}>{menu}</DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
