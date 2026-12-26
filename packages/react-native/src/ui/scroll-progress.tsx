import { ArrowUpStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useCallback, useMemo, useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import Animated, { runOnJS, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { usePresence } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable, type PressableProps } from "./pressable";

const LABELS = { progress: "Reading progress", top: "Back to top" };
export type ScrollProgressValue = SharedValue<number>;

/** How far a list is scrolled, from 0 to 1. Spread `scrollProps` on the ScrollView or the FlatList: `<ScrollView {...scrollProps}>`. */
export function useScrollProgress() {
  const progress = useSharedValue(0);
  const onScroll = useCallback(
    ({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }: NativeSyntheticEvent<NativeScrollEvent>) => {
      const room = contentSize.height - layoutMeasurement.height;
      progress.value = room > 0 ? Math.min(1, Math.max(0, contentOffset.y / room)) : 0;
    },
    [progress],
  );
  return useMemo(() => ({ progress, scrollProps: { onScroll, scrollEventThrottle: 16 } }), [progress, onScroll]);
}

export type ScrollProgressProps = Omit<BoxProps, "children"> & { progress: ScrollProgressValue; labels?: Partial<typeof LABELS> };

/** A thin line that grows while people read. Put it above the list. */
export function ScrollProgress({ progress, labels, ...props }: ScrollProgressProps) {
  const colors = useColors();
  const grow = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return (
    <Box h={3} bg="muted" role="progressbar" aria-label={labels?.progress ?? LABELS.progress} {...props}>
      <Animated.View style={[{ height: "100%", backgroundColor: colors.primary }, grow]} />
    </Box>
  );
}

export type ScrollToTopProps = Omit<PressableProps, "children"> & {
  progress: ScrollProgressValue;
  /** It shows once this share of the way is scrolled, from 0 to 1. */
  showAfter?: number;
  /** Scroll the list to its start here. */
  onPress: () => void;
  labels?: Partial<typeof LABELS>;
};
const RADIUS = 21;
const ROUND = 2 * Math.PI * RADIUS;
const Ring = Animated.createAnimatedComponent(Circle);

/** A round button that goes back to the top, with the progress as a ring around it. */
export function ScrollToTop({ progress, showAfter = 0.1, labels, style, ...props }: ScrollToTopProps) {
  const colors = useColors();
  const [shown, setShown] = useState(false);
  const { mounted, progress: seen } = usePresence(shown);
  const fade = useAnimatedStyle(() => ({ opacity: seen.value, transform: [{ scale: 0.9 + 0.1 * seen.value }] }));
  useAnimatedReaction(
    () => progress.value > showAfter,
    (now, before) => {
      if (now !== before) runOnJS(setShown)(now);
    },
  );
  const ring = useAnimatedProps(() => ({ strokeDashoffset: ROUND * (1 - progress.value) }));
  if (!mounted) return null;
  return (
    <Animated.View style={[{ alignSelf: "flex-start" }, style, fade]}>
      <Pressable size={48} align="center" justify="center" radius="full" bg="bg" pressedBg="muted" aria-label={labels?.top ?? LABELS.top} {...props} style={{ boxShadow: shadow.md }}>
        <Svg width={48} height={48} style={{ position: "absolute" }}>
          <Circle cx={24} cy={24} r={RADIUS} stroke={colors.line} strokeWidth={2.5} fill="none" />
          <Ring animatedProps={ring} cx={24} cy={24} r={RADIUS} stroke={colors.primary} strokeWidth={2.5} fill="none" strokeDasharray={ROUND} strokeLinecap="round" transform="rotate(-90 24 24)" />
        </Svg>
        <Icon as={ArrowUpStrokeIcon} size={20} />
      </Pressable>
    </Animated.View>
  );
}
