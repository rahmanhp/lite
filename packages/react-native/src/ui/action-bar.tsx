import { CancelStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useRef, type ReactNode } from "react";
import { ScrollView } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useAnnounce } from "@/lib/announce";
import { fill } from "@/lib/fill";
import { useInsets, usePresence } from "@/lib/overlay";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Text } from "./text";

const LABELS = {
  /** The name of the bar for screen readers. */
  bar: "Actions for the selection",
  selected: "{count} selected",
  clear: "Clear selection",
};

export type ActionBarProps = BoxProps & {
  /** How many things are selected. The bar shows from 1 on. */
  count: number;
  /** Called by the ×. */
  onClear: () => void;
  /** At the bottom of the parent, over its content, or in the flow. */
  position?: "absolute" | "static";
  /** The actions: ghost Buttons, size sm. They scroll sideways when they don't fit. */
  children: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** What you can do with the selected rows or files. It comes up when something is selected and goes away with the selection. */
export function ActionBar({ count, onClear, position = "absolute", labels, children, style, ...props }: ActionBarProps) {
  const l = { ...LABELS, ...labels };
  const insets = useInsets();
  const { mounted, progress } = usePresence(count > 0);
  // The number stays while the bar goes away, so it doesn't end on "0 selected".
  const last = useRef(count);
  if (count > 0) last.current = count;
  useAnnounce(count > 0 ? fill(l.selected, { count }) : undefined);
  const rise = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ translateY: (1 - progress.value) * 24 }] }));
  if (!mounted) return null;
  return (
    <Animated.View pointerEvents="box-none" style={[position === "absolute" && { position: "absolute", left: 16, right: 16, bottom: insets.bottom + 16 }, { alignItems: "center" }, rise]}>
      <Box row align="center" gap={1} pl={1} radius="sheet" border bg="bg" role="toolbar" aria-label={l.bar} style={[{ maxWidth: "100%", overflow: "hidden", boxShadow: shadow.lg }, style]} {...props}>
        <IconButton aria-label={l.clear} color="fgMuted" onPress={onClear}>
          <CancelStrokeIcon />
        </IconButton>
        <Text variant="small" weight="medium" tabular style={{ flexShrink: 0 }}>
          {fill(l.selected, { count: last.current })}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ alignItems: "center", paddingHorizontal: 4, paddingVertical: 6 }}>
          {children}
        </ScrollView>
      </Box>
    </Animated.View>
  );
}
