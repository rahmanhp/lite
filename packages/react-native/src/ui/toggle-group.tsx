import { shadow } from "@liteds/tokens-react-native";
import { createContext, useContext, type ReactNode } from "react";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";

const SIZES = { sm: { h: 30, px: 2.5 }, md: { h: 36, px: 3 }, lg: { h: 42, px: 4 } } as const;
type Size = keyof typeof SIZES;
type Group = { on: string[]; toggle: (value: string) => void; size: Size; single: boolean; disabled?: boolean };
const GroupContext = createContext<Group | null>(null);

export type ToggleGroupProps = Omit<BoxProps, "size"> & { size?: Size; disabled?: boolean } & (
    | { type?: "single"; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
    | { type: "multiple"; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

const list = (value: string | string[] | undefined) => (value === undefined ? undefined : typeof value === "string" ? (value ? [value] : []) : value);

/** A few options side by side, one or more of them chosen. Give it an `aria-label`. */
export function ToggleGroup({ type = "single", size = "md", value, defaultValue, onValueChange, disabled, ...props }: ToggleGroupProps) {
  const single = type === "single";
  const [on, setOn] = useControlled<string[]>(list(value), list(defaultValue) ?? [], (next) =>
    (onValueChange as ((value: string | string[]) => void) | undefined)?.(single ? (next[0] ?? "") : next),
  );
  const toggle = (item: string) => {
    if (single) {
      if (!on.includes(item)) setOn([item]);
    } else setOn(on.includes(item) ? on.filter((other) => other !== item) : [...on, item]);
  };
  return (
    <GroupContext.Provider value={{ on, toggle, size, single, disabled }}>
      <Box row self="start" align="center" gap={0.5} p={0.75} radius="lg" bg="muted" role={single ? "radiogroup" : "group"} {...props} />
    </GroupContext.Provider>
  );
}

export function ToggleGroupItem({ value, children, style, disabled, ...props }: PressableProps & { value: string; children: ReactNode }) {
  const group = useContext(GroupContext);
  if (!group) throw new Error("ToggleGroupItem must be used inside <ToggleGroup>.");
  const colors = useColors();
  const on = group.on.includes(value);
  return (
    <Pressable
      row
      align="center"
      justify="center"
      gap={2}
      radius="md"
      bg={on ? "bg" : undefined}
      role={group.single ? "radio" : "checkbox"}
      aria-checked={on}
      disabled={disabled ?? group.disabled}
      onPress={() => group.toggle(value)}
      style={[on && { boxShadow: shadow.sm }, style]}
      {...SIZES[group.size]}
      {...props}
    >
      {content(children, { variant: group.size === "lg" ? "body" : "small", weight: "medium", iconSize: 18, truncate: true }, on ? colors.fg : colors.fgMuted)}
    </Pressable>
  );
}
