"use client";

import { ChevronDownStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";

const LABELS = { more: "More options" };
const WIDTHS = { sm: "w-8", md: "w-9", lg: "w-11" } as const;

export type SplitButtonProps = Omit<ButtonProps, "asChild" | "variant"> & {
  variant?: "primary" | "secondary" | "danger";
  /** The other ways to do it: Dropdown Menu items. */
  menu: ReactNode;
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
