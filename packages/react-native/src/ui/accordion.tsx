import { ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import { createContext, useContext, type ReactNode } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { Collapse } from "@/lib/collapse";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { useMoving } from "@/lib/motion";
import { useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable, type PressableProps } from "./pressable";

/** A chevron that turns up while something is open; in a `tree` it points to the side while closed. */
export function TurningChevron({ open, size = 16, color = "fgMuted", tree }: { open: boolean; size?: number; color?: Color; tree?: boolean }) {
  const turn = useMoving(open ? 1 : 0);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${tree ? (turn.value - 1) * 90 : turn.value * 180}deg` }] }));
  return (
    <Animated.View style={style}>
      <Icon as={ChevronDownStrokeIcon} size={size} color={color} />
    </Animated.View>
  );
}

const Root = createContext<{ open: string[]; toggle: (value: string) => void } | null>(null);
const Item = createContext<{ value: string; disabled?: boolean }>({ value: "" });

export type AccordionProps = BoxProps &
  (
    | { type?: "single"; /** Lets people close the open item. */ collapsible?: boolean; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
    | { type: "multiple"; collapsible?: undefined; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

const list = (value: string | string[] | undefined) => (value === undefined ? undefined : typeof value === "string" ? (value ? [value] : []) : value);

export function Accordion({ type = "single", collapsible = true, value, defaultValue, onValueChange, ...props }: AccordionProps) {
  const [open, setOpen] = useControlled<string[]>(list(value), list(defaultValue) ?? [], (next) =>
    (onValueChange as ((value: string | string[]) => void) | undefined)?.(type === "single" ? (next[0] ?? "") : next),
  );
  const toggle = (item: string) => {
    if (open.includes(item)) {
      if (type === "multiple" || collapsible) setOpen(open.filter((other) => other !== item));
    } else setOpen(type === "multiple" ? [...open, item] : [item]);
  };
  return (
    <Root.Provider value={{ open, toggle }}>
      <Box {...props} />
    </Root.Provider>
  );
}

export function AccordionItem({ value, disabled, style, ...props }: BoxProps & { value: string; disabled?: boolean }) {
  const colors = useColors();
  return (
    <Item.Provider value={{ value, disabled }}>
      <Box style={[{ borderBottomWidth: 1, borderColor: colors.line }, style]} {...props} />
    </Item.Provider>
  );
}

function useItem() {
  const root = useContext(Root);
  const item = useContext(Item);
  if (!root) throw new Error("AccordionItem must be used inside <Accordion>.");
  return { ...item, open: root.open.includes(item.value), toggle: () => root.toggle(item.value) };
}

export function AccordionTrigger({ children, ...props }: PressableProps & { children: ReactNode }) {
  const { open, toggle, disabled } = useItem();
  const colors = useColors();
  return (
    <Pressable row align="center" justify="between" gap={2} py={3} aria-expanded={open} disabled={disabled} onPress={toggle} style={{ minHeight: 52 }} {...props}>
      <Box row flex align="center" gap={2}>
        {content(children, { variant: "body", weight: "medium" }, colors.fg)}
      </Box>
      <TurningChevron open={open} size={18} />
    </Pressable>
  );
}

export function AccordionContent({ children, ...props }: BoxProps) {
  const colors = useColors();
  return (
    <Collapse open={useItem().open}>
      <Box pb={4} {...props}>
        {content(children, { variant: "small" }, colors.fgMuted)}
      </Box>
    </Collapse>
  );
}
