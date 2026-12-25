import { useMemo } from "react";
import { content } from "@/lib/content";
import { alpha, useColors } from "@/lib/theme";
import { Pressable, type PressableProps } from "./pressable";
import { Spinner } from "./spinner";

const SIZES = {
  sm: { h: 36, px: 3.5, variant: "small", iconSize: 18, gap: 1.5 },
  md: { h: 44, px: 4.5, variant: "small", iconSize: 20, gap: 2 },
  lg: { h: 50, px: 5.5, variant: "body", iconSize: 22, gap: 2 },
} as const;

export type ButtonProps = Omit<PressableProps, "size"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: keyof typeof SIZES;
  /** Shows a spinner instead of the content and takes no taps, while the action runs. */
  loading?: boolean;
};

export function useButtonColors(variant: NonNullable<ButtonProps["variant"]>) {
  const colors = useColors();
  return useMemo(
    () =>
      ({
        primary: { bg: colors.primary, pressed: colors.primaryHover, text: colors.primaryFg, line: undefined },
        secondary: { bg: colors.bg, pressed: colors.muted, text: colors.fg, line: colors.line },
        ghost: { bg: undefined, pressed: colors.muted, text: colors.fg, line: undefined },
        danger: { bg: colors.dangerSolid, pressed: alpha(colors.dangerSolid, 0.85), text: colors.primaryFg, line: undefined },
      })[variant],
    [colors, variant],
  );
}

/** Text in it becomes the label, and Lite Icons take its size and color: `<Button><PlusStrokeIcon />New</Button>`. */
export function Button({ variant = "primary", size = "md", loading = false, disabled, children, ...props }: ButtonProps) {
  const look = useButtonColors(variant);
  const { h, px, gap, ...text } = SIZES[size];
  return (
    <Pressable
      row
      align="center"
      justify="center"
      h={h}
      px={px}
      gap={gap}
      radius="button"
      bg={look.bg}
      border={look.line}
      pressedBg={look.pressed}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size={20} color={look.text} /> : content(children, { ...text, weight: "medium", truncate: true }, look.text)}
    </Pressable>
  );
}
