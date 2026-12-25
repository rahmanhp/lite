import { CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { useControlled } from "@/lib/controlled";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { useFieldControl } from "./field";
import { Icon } from "./icon";
import { Box } from "./box";
import { Pressable, type PressableProps } from "./pressable";

const SIZES = { sm: 18, md: 22, lg: 24 } as const;
export type CheckedState = boolean | "indeterminate";

/** The box alone, for a row that is tapped as a whole. */
export function CheckMark({ checked, size = "md", invalid }: { checked: CheckedState; size?: keyof typeof SIZES; invalid?: boolean }) {
  const side = SIZES[size];
  const on = checked !== false;
  return (
    <Box align="center" justify="center" size={side} shrink={false} radius="sm" bg={on ? "primary" : "bg"} style={{ borderRadius: 6 }} border={invalid ? "danger" : on ? "primary" : "lineStrong"}>
      {on && <Icon as={checked === "indeterminate" ? MinusStrokeIcon : CheckStrokeIcon} size={side - 6} color="primaryFg" />}
    </Box>
  );
}

export type CheckboxProps = Omit<PressableProps, "size" | "children"> & {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: boolean) => void;
  size?: keyof typeof SIZES;
  invalid?: boolean;
  /** The label. The whole row can be tapped and is read as one control. Without it, give an `aria-label`. */
  children?: ReactNode;
};

export function Checkbox({ checked, defaultChecked = false, onCheckedChange, size, invalid, disabled, children, ...props }: CheckboxProps) {
  const [on, setOn] = useControlled<CheckedState>(checked, defaultChecked, onCheckedChange as (next: CheckedState) => void);
  const field = useFieldControl({ ...props, disabled, invalid });
  const colors = useColors();
  return (
    <Pressable
      row
      align="center"
      gap={3}
      self={children ? undefined : "start"}
      role="checkbox"
      aria-checked={on === "indeterminate" ? "mixed" : on}
      aria-label={children ? undefined : field["aria-label"]}
      disabled={field.disabled}
      hitSlop={children ? 4 : 12}
      onPress={() => setOn(on !== true)}
      {...props}
    >
      <CheckMark checked={on} size={size} invalid={field.invalid} />
      {content(children, { variant: "body" }, colors.fg)}
    </Pressable>
  );
}
