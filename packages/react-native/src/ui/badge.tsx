import { content } from "@/lib/content";
import { colorOf, useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

const VARIANTS = {
  default: { bg: "primary", text: "primaryFg" },
  secondary: { bg: "muted", text: "fg" },
  outline: { border: "lineStrong", text: "fg" },
  success: { bg: "successSubtle", text: "success" },
  warning: { bg: "warningSubtle", text: "warning" },
  danger: { bg: "dangerSubtle", text: "danger" },
} as const;

export type BadgeProps = Omit<BoxProps, "size"> & {
  variant?: keyof typeof VARIANTS;
  size?: "sm" | "md";
  /** A small dot in the text color before the label. */
  dot?: boolean;
};

/** A short word about something: its state, its kind or a count. */
export function Badge({ variant = "default", size = "sm", dot, children, ...props }: BadgeProps) {
  const colors = useColors();
  const { text, ...look } = VARIANTS[variant];
  const color = colorOf(colors, text);
  return (
    <Box row align="center" self="start" gap={1.5} px={size === "sm" ? 2 : 2.5} radius="full" shrink={false} style={{ minHeight: size === "sm" ? 22 : 26 }} {...look} {...props}>
      {dot && <Box size={6} radius="full" bg={color} />}
      {content(children, { variant: size === "sm" ? "caption" : "small", weight: "medium", iconSize: size === "sm" ? 12 : 14 }, color)}
    </Box>
  );
}
