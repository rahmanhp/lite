import { platform } from "@liteds/tokens-react-native";
import type { ComponentRef, ReactNode, Ref } from "react";
import { Platform, Pressable as NativePressable, type PressableProps as NativePressableProps, type StyleProp, type View, type ViewStyle } from "react-native";
import { takeLayout, type LayoutProps } from "@/lib/style";
import { colorOf, useColors, type Color } from "@/lib/theme";

export type PressableProps = Omit<NativePressableProps, "style" | "children"> &
  LayoutProps & {
    ref?: Ref<ComponentRef<typeof View>>;
    style?: StyleProp<ViewStyle>;
    /** The color while a finger is on it. Without it, the content fades a little. */
    pressedBg?: Color;
    /** Not a button here: it can't be pressed, and it doesn't look disabled. */
    inert?: boolean;
    children?: ReactNode;
  };

/** In a browser, holding a finger on it would select its words. */
const WEB = Platform.OS === "web" ? ({ userSelect: "none" } as ViewStyle) : undefined;

/** Anything that can be tapped, with the layout props of Box. Small ones get a touch area of the size the device asks for. */
export function Pressable({ pressedBg, disabled, inert, hitSlop, role = inert ? "none" : "button", ...props }: PressableProps) {
  const colors = useColors();
  const [layout, { style, ...rest }] = takeLayout(props, colors);
  const height = typeof layout.height === "number" ? layout.height : undefined;
  const width = typeof layout.width === "number" ? layout.width : undefined;
  const missing = (side: number | undefined) => (side === undefined ? 0 : Math.max(0, (platform.sizeTarget - side) / 2));
  return (
    <NativePressable
      role={role}
      disabled={disabled || inert}
      aria-disabled={disabled || undefined}
      hitSlop={hitSlop ?? { top: missing(height), bottom: missing(height), left: missing(width), right: missing(width) }}
      style={({ pressed }) => [
        WEB,
        layout,
        style,
        pressed && (pressedBg ? { backgroundColor: colorOf(colors, pressedBg) } : { opacity: 0.6 }),
        disabled && { opacity: 0.5 },
      ]}
      {...rest}
    />
  );
}
