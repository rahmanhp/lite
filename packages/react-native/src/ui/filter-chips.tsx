import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { Enter } from "@/lib/enter";
import { menuPanel, MenuRow } from "@/lib/menu";
import { Anchored } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import type { ViewRef } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

const LABELS = { clear: "Clear all" };
const chip = (on: boolean) => ({ row: true, align: "center", gap: 1.5, h: 36, px: 3.5, radius: "full", border: on ? "link" : "line", bg: on ? "primarySubtle" : "bg", pressedBg: on ? undefined : "muted" }) as const;

export type FilterChipsProps = BoxProps & {
  /** Names the group, such as "Filter tasks". */
  "aria-label": string;
  /** Shows Clear all when set. Set it only while a filter is on. */
  onClear?: () => void;
  /** Lets the chips wrap onto more lines instead of scrolling sideways. */
  wrap?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** A row of filters over a list. Each chip is on or off, or opens a menu with several values. */
export function FilterChips({ onClear, wrap = false, labels, children, ...props }: FilterChipsProps) {
  const l = { ...LABELS, ...labels };
  const row = (
    <Box row align="center" gap={2} wrap={wrap} role="group" {...props}>
      {children}
      {onClear && (
        <Pressable justify="center" h={36} px={2} onPress={onClear}>
          <Text variant="small" weight="medium" color="link">
            {l.clear}
          </Text>
        </Pressable>
      )}
    </Box>
  );
  return wrap ? (
    row
  ) : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
      {row}
    </ScrollView>
  );
}

export type FilterChipProps = PressableProps & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** How many results the filter gives. */
  count?: number;
  /** Shown while the chip is off; the check takes its place. */
  icon?: ReactNode;
};

/** One filter that is on or off. The check comes in, so on and off differ by more than color. */
export function FilterChip({ pressed: pressedProp, defaultPressed = false, onPressedChange, count, icon, children, onPress, ...props }: FilterChipProps) {
  const colors = useColors();
  const [pressed, setPressed] = useControlled(pressedProp, defaultPressed, onPressedChange);
  const color = pressed ? colors.link : colors.fg;
  return (
    <Pressable
      {...chip(pressed)}
      role="switch"
      aria-checked={pressed}
      onPress={(event) => {
        onPress?.(event);
        setPressed(!pressed);
      }}
      {...props}
    >
      {pressed ? (
        <Enter pop>
          <Icon as={CheckStrokeIcon} size={16} color="link" />
        </Enter>
      ) : (
        content(icon, { iconSize: 16 }, color)
      )}
      {content(children, { variant: "small", weight: "medium" }, color)}
      {count !== undefined && (
        <Text variant="small" color={pressed ? "link" : "fgMuted"} tabular>
          {count}
        </Text>
      )}
    </Pressable>
  );
}

export type FilterChipMenuProps = Omit<PressableProps, "children"> & {
  /** What the values are, such as "Status". */
  label: string;
  options: { value: string; label: string }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

/** One filter with several values in a menu. The chip shows the value, or how many are on. */
export function FilterChipMenu({ label, options, value: valueProp, defaultValue = [], onValueChange, ...props }: FilterChipMenuProps) {
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const anchor = useRef<ViewRef>(null);
  const on = options.filter((option) => value.includes(option.value));
  const color = on.length > 0 ? "link" : "fg";
  return (
    <>
      <Pressable ref={anchor} {...chip(on.length > 0)} aria-expanded={open} aria-label={[label, ...on.map((option) => option.label)].join(", ")} onPress={() => setOpen(true)} {...props}>
        <Text variant="small" weight="medium" color={color}>
          {label}
        </Text>
        {on.length > 0 && (
          <Text variant="small" color={color} truncate style={{ maxWidth: 160 }}>
            {on.length === 1 ? on[0]!.label : on.length}
          </Text>
        )}
        <Icon as={ChevronDownStrokeIcon} size={14} color={color} />
      </Pressable>
      {/* The menu stays open, so people can choose more than one. */}
      <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} role="menu" label={label} style={menuPanel}>
        {options.map((option) => {
          const checked = value.includes(option.value);
          return (
            <MenuRow key={option.value} role="checkbox" aria-checked={checked} selected={checked} onPress={() => setValue(options.map((other) => other.value).filter((other) => (other === option.value ? !checked : value.includes(other))))}>
              {option.label}
            </MenuRow>
          );
        })}
      </Anchored>
    </>
  );
}
