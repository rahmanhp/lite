import type { ReactNode } from "react";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { useColors } from "@/lib/theme";
import { Pressable, type PressableProps } from "./pressable";

const SIZES = { sm: { h: 36, px: 2, iconSize: 18 }, md: { h: 44, px: 3, iconSize: 20 }, lg: { h: 50, px: 4, iconSize: 22 } } as const;
export type ToggleProps = Omit<PressableProps, "size"> & {
  size?: keyof typeof SIZES;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  children: ReactNode;
};

/** A button that stays on, such as Bold. */
export function Toggle({ size = "md", pressed, defaultPressed = false, onPressedChange, children, ...props }: ToggleProps) {
  const [on, setOn] = useControlled(pressed, defaultPressed, onPressedChange);
  const { iconSize, ...box } = SIZES[size];
  return (
    <Pressable row align="center" justify="center" self="start" gap={1.5} radius="control" bg={on ? "muted" : undefined} pressedBg="muted" role="switch" aria-checked={on} onPress={() => setOn(!on)} {...box} {...props}>
      {content(children, { variant: "small", weight: "medium", iconSize }, useColors().fg)}
    </Pressable>
  );
}
