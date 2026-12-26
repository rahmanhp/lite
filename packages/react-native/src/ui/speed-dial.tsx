import { PlusStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useRef, useState, type ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { Enter } from "@/lib/enter";
import { useMoving } from "@/lib/motion";
import { Layer } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import type { ViewRef } from "@/lib/trigger";
import { Box } from "./box";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

export type SpeedDialAction = { label: string; icon: ReactNode; onSelect?: () => void; disabled?: boolean };
export type SpeedDialProps = Omit<PressableProps, "aria-label" | "children"> & {
  /** Names the button, such as "Create". */
  "aria-label": string;
  actions: readonly SpeedDialAction[];
  /** The icon of the button; it turns by 45 degrees while the actions are open. */
  icon?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};
const SIDE = 56;

/** One round button that opens a few ways to start something. Place it in a corner with `style`: `position: "absolute"`, `right` and `bottom`. */
export function SpeedDial({ actions, icon = <PlusStrokeIcon />, open: openProp, onOpenChange, style, "aria-label": label, ...props }: SpeedDialProps) {
  const colors = useColors();
  const window = useWindowDimensions();
  const [open, setOpen] = useControlled(openProp, false, onOpenChange);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const anchor = useRef<ViewRef>(null);
  const show = () =>
    anchor.current?.measureInWindow((x, y) => {
      setAt({ x, y });
      setOpen(true);
    });
  const start = at.x + SIDE / 2 < window.width / 2;
  const up = at.y + SIDE / 2 > window.height / 2;
  const button = (over: boolean) => (
    <Pressable align="center" justify="center" size={SIDE} radius="full" bg="primary" pressedBg="primaryHover" aria-label={label} aria-expanded={open} {...props} onPress={over ? () => setOpen(false) : show} style={{ boxShadow: shadow.lg }}>
      <Turn on={over}>{content(icon, { iconSize: 26 }, colors.primaryFg)}</Turn>
    </Pressable>
  );
  const list = (
    <Box gap={3} align={start ? "start" : "end"} role="menu" aria-label={label}>
      {actions.map((action, i) => (
        <Enter key={action.label} pop delay={(up ? actions.length - 1 - i : i) * 30}>
          <Pressable
            align="center"
            gap={3}
            hitSlop={{ top: 4, bottom: 4 }}
            role="menuitem"
            aria-label={action.label}
            disabled={action.disabled}
            onPress={() => {
              setOpen(false);
              action.onSelect?.();
            }}
            style={{ flexDirection: start ? "row-reverse" : "row" }}
          >
            <Box px={3} py={1.5} radius="md" bg="bg" style={{ boxShadow: shadow.md }}>
              <Text variant="small" weight="medium">
                {action.label}
              </Text>
            </Box>
            <Box align="center" justify="center" size={44} mx={1.5} radius="full" bg="bg" style={{ boxShadow: shadow.md }}>
              {content(action.icon, { iconSize: 20 }, colors.fg)}
            </Box>
          </Pressable>
        </Enter>
      ))}
    </Box>
  );
  return (
    <View ref={anchor} collapsable={false} style={[{ width: SIDE, height: SIDE }, style]}>
      {button(false)}
      <Layer open={open} onClose={() => setOpen(false)} speed="normal">
        {() => (
          <View pointerEvents="box-none" style={{ position: "absolute", gap: 16, alignItems: start ? "flex-start" : "flex-end", ...(start ? { left: at.x } : { right: window.width - at.x - SIDE }), ...(up ? { bottom: window.height - at.y - SIDE } : { top: at.y }) }}>
            {up && list}
            {button(true)}
            {!up && list}
          </View>
        )}
      </Layer>
    </View>
  );
}

function Turn({ on, children }: { on: boolean; children: ReactNode }) {
  const at = useMoving(on ? 1 : 0, "slow", 0);
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${at.value * 45}deg` }] }));
  return <Animated.View style={turn}>{children}</Animated.View>;
}
