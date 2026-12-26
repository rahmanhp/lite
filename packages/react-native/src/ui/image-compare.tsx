import { shadow } from "@liteds/tokens-react-native";
import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

const LABELS = { slider: "Compare the images", before: "Before", after: "After", value: "{value}% {before}" };

export type ImageCompareProps = Omit<BoxProps, "children"> & {
  /** The first image, on the left: an Image that fills its space, or anything else that does. */
  before: ReactNode;
  after: ReactNode;
  /** Width divided by height. */
  aspect?: number;
  /** Where the line starts, from 0 to 100. */
  defaultPosition?: number;
  /** The names of the two sides, in the corners. */
  tags?: boolean;
  labels?: Partial<typeof LABELS>;
};

function Tag({ children, side, shown }: { children: string; side: "left" | "right"; shown: boolean }) {
  return (
    <Box px={2} py={1} radius="sm" pointerEvents="none" style={{ position: "absolute", top: 12, [side]: 12, backgroundColor: "#00000099", opacity: shown ? 1 : 0 }}>
      <Text variant="caption" weight="medium" color="#ffffff">
        {children}
      </Text>
    </Box>
  );
}

/** Two versions of one picture on top of each other, with a line people drag to see more of one or the other. */
export function ImageCompare({ before, after, aspect = 16 / 9, defaultPosition = 50, tags = true, labels, style, ...props }: ImageCompareProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [position, setPosition] = useState(defaultPosition);
  const set = (value: number) => setPosition(Math.min(100, Math.max(0, value)));
  const to = (x: number) => size.width > 0 && set((x / size.width) * 100);
  const pan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-4, 4])
    .failOffsetY([-16, 16])
    .onUpdate((event) => to(event.x));
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((event) => to(event.x));
  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Box
        radius="card"
        accessible
        role="slider"
        aria-label={l.slider}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={fill(l.value, { value: Math.round(position), before: l.before })}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => set(position + (event.nativeEvent.actionName === "increment" ? 10 : -10))}
        onLayout={(event) => setSize(event.nativeEvent.layout)}
        style={[{ aspectRatio: aspect, overflow: "hidden" }, style]}
        {...props}
      >
        <View style={StyleSheet.absoluteFill}>{after}</View>
        <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${position}%`, overflow: "hidden" }}>
          <View style={{ width: size.width, height: size.height }}>{before}</View>
        </View>
        {tags && <Tag side="left" shown={position > 20}>{l.before}</Tag>}
        {tags && <Tag side="right" shown={position < 80}>{l.after}</Tag>}
        <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: `${position}%`, width: 2, marginLeft: -1, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
          <Box row align="center" justify="center" gap={1} radius="full" style={{ width: 36, height: 36, backgroundColor: "#fff", boxShadow: shadow.md }}>
            <View style={{ width: 2, height: 14, borderRadius: 1, backgroundColor: colors.primary }} />
            <View style={{ width: 2, height: 14, borderRadius: 1, backgroundColor: colors.primary }} />
          </Box>
        </View>
      </Box>
    </GestureDetector>
  );
}
