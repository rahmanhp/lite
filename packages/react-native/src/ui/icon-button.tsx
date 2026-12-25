import { content } from "@/lib/content";
import { colorOf, useColors, type Color } from "@/lib/theme";
import { useButtonColors } from "./button";
import { Pressable, type PressableProps } from "./pressable";

const SIZES = { sm: [36, 18], md: [44, 20], lg: [50, 24] } as const;

export type IconButtonProps = Omit<PressableProps, "aria-label" | "size"> & {
  /** Required: an icon alone needs a name for screen readers. */
  "aria-label": string;
  variant?: "primary" | "secondary" | "ghost";
  size?: keyof typeof SIZES;
  /** The color of the icon, when it is not the one of the variant. */
  color?: Color;
};

/** A square button with one icon. */
export function IconButton({ variant = "ghost", size = "md", color, children, ...props }: IconButtonProps) {
  const look = useButtonColors(variant);
  const colors = useColors();
  const [side, iconSize] = SIZES[size];
  return (
    <Pressable align="center" justify="center" size={side} radius="button" bg={look.bg} border={look.line} pressedBg={look.pressed} {...props}>
      {content(children, { iconSize, variant: "small", weight: "medium" }, color ? colorOf(colors, color) : look.text)}
    </Pressable>
  );
}
