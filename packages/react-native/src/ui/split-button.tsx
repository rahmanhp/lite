import { ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { alpha } from "@/lib/theme";
import { Box } from "./box";
import { Button, useButtonColors, type ButtonProps } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";

const LABELS = { more: "More options" };

export type SplitButtonProps = Omit<ButtonProps, "variant"> & {
  variant?: "primary" | "secondary" | "danger";
  /** The other ways to do it: `DropdownMenuItem`s. */
  menu: ReactNode;
  /** Which side of the button the menu lines up with. */
  align?: "start" | "center" | "end";
  /** Whether the menu is open. Leave it out and the button keeps track itself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<typeof LABELS>;
};

/** The usual action in one tap, and other ways to do it in a menu next to it. */
export function SplitButton({ variant = "primary", size = "md", menu, align = "end", open, onOpenChange, labels, disabled, loading, style, ...props }: SplitButtonProps) {
  const look = useButtonColors(variant);
  return (
    <Box row self="start">
      <Button variant={variant} size={size} disabled={disabled} loading={loading} style={[{ borderTopEndRadius: 0, borderBottomEndRadius: 0, borderEndWidth: 0 }, style]} {...props} />
      <Box w={1} bg={look.line ?? alpha(look.text, 0.3)} />
      <DropdownMenu open={open} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <Button variant={variant} size={size} px={0} w={size === "sm" ? 36 : 44} hitSlop={{ right: 8, top: 8, bottom: 8 }} disabled={disabled || loading} aria-label={labels?.more ?? LABELS.more} style={{ borderTopStartRadius: 0, borderBottomStartRadius: 0, borderStartWidth: 0 }}>
            <ChevronDownStrokeIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align}>{menu}</DropdownMenuContent>
      </DropdownMenu>
    </Box>
  );
}
