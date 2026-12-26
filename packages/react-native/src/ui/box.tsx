import type { ComponentRef, Ref } from "react";
import { View, type ViewProps } from "react-native";
import { takeLayout, type LayoutProps } from "@/lib/style";
import { useColors } from "@/lib/theme";

export type BoxProps = ViewProps & LayoutProps & { ref?: Ref<ComponentRef<typeof View>> };

/** A `View` with its layout as props, in Lite steps of 4 dp: `<Box row align="center" gap={2} p={4} bg="surface">`. */
export function Box(props: BoxProps) {
  const [layout, { style, ...rest }] = takeLayout(props, useColors());
  return <View style={[layout, style]} {...rest} />;
}
