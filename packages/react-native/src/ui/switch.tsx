import { Switch as NativeSwitch, Platform } from "react-native";
import type { ReactNode } from "react";
import { useControlled } from "@/lib/controlled";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box } from "./box";
import { useFieldControl } from "./field";
import { Pressable, type PressableProps } from "./pressable";

export type SwitchProps = Omit<PressableProps, "children"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** The label, before the switch. The whole row can be tapped and is read as one control. Without it, give an `aria-label`. */
  children?: ReactNode;
};

/** The switch of the device in Lite colors. */
export function Switch({ checked, defaultChecked = false, onCheckedChange, disabled, children, ...props }: SwitchProps) {
  const colors = useColors();
  const [on, setOn] = useControlled(checked, defaultChecked, onCheckedChange);
  const field = useFieldControl({ ...props, disabled });
  const control = (
    <NativeSwitch
      value={on}
      onValueChange={setOn}
      disabled={field.disabled}
      trackColor={{ false: colors.lineStrong, true: colors.primary }}
      ios_backgroundColor={colors.lineStrong}
      thumbColor={Platform.OS === "ios" ? undefined : "#ffffff"}
      {...(Platform.OS === "web" && { activeThumbColor: "#ffffff" })}
      aria-label={children ? undefined : field["aria-label"]}
      accessible={!children}
    />
  );
  if (!children) return <Box self="start" style={props.style}>{control}</Box>;
  return (
    <Pressable row align="center" justify="between" gap={3} role="switch" aria-checked={on} disabled={field.disabled} onPress={() => setOn(!on)} {...props}>
      <Box flex>{content(children, { variant: "body" }, colors.fg)}</Box>
      <Box pointerEvents="none" aria-hidden>
        {control}
      </Box>
    </Pressable>
  );
}
