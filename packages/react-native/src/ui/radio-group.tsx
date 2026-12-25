import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useControlled } from "@/lib/controlled";
import { content } from "@/lib/content";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { useFieldControl } from "./field";
import { Pressable, type PressableProps } from "./pressable";

const SIZES = { sm: [18, 8], md: [22, 10], lg: [24, 11] } as const;
type Group = { value: string; setValue: (value: string) => void; disabled?: boolean; invalid?: boolean };
const GroupContext = createContext<Group | null>(null);

export type RadioGroupProps = Omit<BoxProps, "aria-label"> & {
  "aria-label"?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
};

export function RadioGroup({ value, defaultValue = "", onValueChange, disabled, invalid, ...props }: RadioGroupProps) {
  const [now, setValue] = useControlled(value, defaultValue, onValueChange);
  const field = useFieldControl({ ...props, disabled, invalid });
  const group = useMemo(() => ({ value: now, setValue, disabled: field.disabled, invalid: field.invalid }), [now, setValue, field.disabled, field.invalid]);
  return (
    <GroupContext.Provider value={group}>
      <Box role="radiogroup" gap={3} {...props} aria-label={field["aria-label"]} />
    </GroupContext.Provider>
  );
}

/** The circle alone, for a row that is tapped as a whole. */
export function RadioMark({ checked, size = "md", invalid }: { checked: boolean; size?: keyof typeof SIZES; invalid?: boolean }) {
  const [side, dot] = SIZES[size];
  return (
    <Box align="center" justify="center" size={side} shrink={false} radius="full" bg={checked ? "primary" : "bg"} border={invalid ? "danger" : checked ? "primary" : "lineStrong"}>
      {checked && <Box size={dot} radius="full" bg="primaryFg" />}
    </Box>
  );
}

export type RadioGroupItemProps = Omit<PressableProps, "size" | "children"> & {
  value: string;
  size?: keyof typeof SIZES;
  /** The label. The whole row can be tapped and is read as one control. Without it, give an `aria-label`. */
  children?: ReactNode;
};

export function RadioGroupItem({ value, size, disabled, children, ...props }: RadioGroupItemProps) {
  const group = useContext(GroupContext);
  if (!group) throw new Error("RadioGroupItem must be used inside <RadioGroup>.");
  const colors = useColors();
  const checked = group.value === value;
  return (
    <Pressable row align="center" gap={3} role="radio" aria-checked={checked} disabled={disabled ?? group.disabled} hitSlop={children ? 4 : 12} onPress={() => group.setValue(value)} {...props}>
      <RadioMark checked={checked} size={size} invalid={group.invalid} />
      {content(children, { variant: "body" }, colors.fg)}
    </Pressable>
  );
}
