import { ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import { Children, createContext, isValidElement, useContext, useMemo, type ReactElement, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { useControlled } from "@/lib/controlled";
import { MenuLabel, menuPanel, MenuRow, MenuSeparator, type MenuRowProps } from "@/lib/menu";
import { plain } from "@/lib/named";
import { Anchored, OpenRoot, useOpen, type OpenProps } from "@/lib/overlay";
import { useFieldControl } from "./field";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

type Choice = { value: string; choose: (value: string) => void; words: Map<string, ReactNode>; disabled?: boolean };
const SelectContext = createContext<Choice | null>(null);

function useSelect() {
  const select = useContext(SelectContext);
  if (!select) throw new Error("The parts of a select must be used inside <Select>.");
  return select;
}

/** Reads what the options say from the tree, so the closed field can show the chosen one. */
function collect(children: ReactNode, words: Map<string, ReactNode>) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const { props, type } = child as ReactElement<{ value?: string; children?: ReactNode }>;
    if (type === SelectItem && props.value !== undefined) words.set(props.value, props.children);
    else collect(props.children, words);
  });
  return words;
}

export type SelectProps = OpenProps & { value?: string; defaultValue?: string; onValueChange?: (value: string) => void; disabled?: boolean; children: ReactNode };

/** Picks one of a list of options. */
export function Select({ value, defaultValue = "", onValueChange, disabled, children, ...props }: SelectProps) {
  const [now, choose] = useControlled(value, defaultValue, onValueChange);
  const words = useMemo(() => collect(children, new Map()), [children]);
  const select = useMemo(() => ({ value: now, choose, words, disabled }), [now, choose, words, disabled]);
  return (
    <SelectContext.Provider value={select}>
      <OpenRoot {...props}>{children}</OpenRoot>
    </SelectContext.Provider>
  );
}

const SIZES = { sm: { h: 36, px: 2.5 }, md: { h: 44, px: 3 }, lg: { h: 50, px: 3.5 } } as const;
export type SelectTriggerProps = Omit<PressableProps, "size"> & { size?: keyof typeof SIZES; invalid?: boolean };

/** The closed field. Its name comes from the Field around it, or `aria-label`; the chosen option is its value. */
export function SelectTrigger({ size = "md", invalid, disabled, children, ...props }: SelectTriggerProps) {
  const select = useSelect();
  const { open, setOpen, anchor } = useOpen("SelectTrigger");
  const field = useFieldControl({ ...props, disabled: disabled ?? select.disabled, invalid });
  return (
    <Pressable
      ref={anchor}
      row
      align="center"
      gap={2}
      radius="control"
      border={open ? "link" : field.invalid ? "danger" : "lineStrong"}
      bg={field.disabled ? "muted" : "bg"}
      role="combobox"
      aria-expanded={open}
      accessibilityValue={{ text: plain(select.words.get(select.value)) }}
      onPress={() => setOpen(true)}
      {...SIZES[size]}
      {...props}
      aria-label={field["aria-label"]}
      disabled={field.disabled}
    >
      <Box flex>{children}</Box>
      <Icon as={ChevronDownStrokeIcon} size={18} color="fgMuted" />
    </Pressable>
  );
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value, words } = useSelect();
  const chosen = words.get(value);
  return (
    <Text truncate color={chosen === undefined ? "fgSubtle" : "fg"}>
      {chosen === undefined ? (value || placeholder) : plain(chosen)}
    </Text>
  );
}

export function SelectContent({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { open, setOpen, anchor } = useOpen("SelectContent");
  return (
    <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} matchWidth role="listbox" style={[menuPanel, style]}>
      {children}
    </Anchored>
  );
}

export function SelectItem({ value, ...props }: MenuRowProps & { value: string }) {
  const select = useSelect();
  const { setOpen } = useOpen("SelectItem");
  const chosen = select.value === value;
  return (
    <MenuRow
      role="option"
      selected={chosen}
      aria-selected={chosen}
      onPress={() => {
        select.choose(value);
        setOpen(false);
      }}
      {...props}
    />
  );
}

export const SelectGroup = (props: BoxProps) => <Box role="group" {...props} />;
export const SelectLabel = MenuLabel;
export const SelectSeparator = MenuSeparator;
