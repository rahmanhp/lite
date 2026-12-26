import { PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { Children, useEffect, useId, useState } from "react";
import { ScrollView } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { colorOf, useColors, useStill, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";

const LABELS = { pause: "Pause the moving row", play: "Play the moving row" };

export type MarqueeProps = Omit<BoxProps, "gap"> & {
  /** Seconds for one round. */
  duration?: number;
  /** Space between the items, in steps of 4 dp. */
  gap?: number;
  /** Runs to the right, or down. */
  reverse?: boolean;
  /** Runs upwards instead of sideways. Give it a height. */
  vertical?: boolean;
  /** Fades the two ends into this color, the background it stands on. `false` cuts them off. */
  fade?: Color | false;
  labels?: Partial<typeof LABELS>;
};

/**
 * A row that runs past without an end, such as logos or quotes. It has a pause button. With reduced motion it stands
 * still and scrolls by hand.
 */
export function Marquee({ duration = 40, gap = 4, reverse = false, vertical = false, fade = "bg", labels, children, ...props }: MarqueeProps) {
  const l = { ...LABELS, ...labels };
  const still = useStill();
  const [paused, setPaused] = useState(false);
  const [length, setLength] = useState(0);
  const at = useSharedValue(0);
  const runs = !still && !paused && length > 0;

  useEffect(() => {
    if (!runs) return;
    // Goes on from where it stopped, and then in full rounds.
    const round = (share: number) => ({ duration: duration * 1000 * share, easing: Easing.linear });
    at.value = withSequence(withTiming(1, round(1 - at.value)), withTiming(0, { duration: 0 }), withRepeat(withTiming(1, round(1)), -1));
    return () => cancelAnimation(at);
  }, [runs, duration, at]);

  const move = useAnimatedStyle(() => {
    const by = -(reverse ? 1 - at.value : at.value) * length;
    return { transform: [vertical ? { translateY: by } : { translateX: by }] };
  });
  const items = Children.toArray(children);
  // Every copy ends with a gap, so the next one follows at the same distance.
  const copy = (hidden: boolean) => (
    <Box
      row={!vertical}
      gap={gap}
      shrink={false}
      aria-hidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : undefined}
      pointerEvents={hidden ? "none" : undefined}
      {...(vertical ? { pb: gap } : { pr: gap })}
      onLayout={hidden ? undefined : ({ nativeEvent: { layout } }) => setLength(vertical ? layout.height : layout.width)}
    >
      {items}
    </Box>
  );
  if (still) {
    return (
      <Box {...props}>
        <ScrollView horizontal={!vertical}>{copy(false)}</ScrollView>
      </Box>
    );
  }
  return (
    <Box {...props}>
      <Box style={{ overflow: "hidden", ...(vertical && { flex: 1 }) }}>
        <Animated.View style={[{ flexDirection: vertical ? "column" : "row" }, move]}>
          {copy(false)}
          {/* The same items again, so the row never shows its end. */}
          {copy(true)}
          {copy(true)}
        </Animated.View>
        {fade && <Ends color={fade} vertical={vertical} />}
      </Box>
      <Pressable
        size={32}
        align="center"
        justify="center"
        radius="full"
        bg="bg"
        border
        pressedBg="muted"
        aria-label={paused ? l.play : l.pause}
        onPress={() => setPaused(!paused)}
        style={{ position: "absolute", right: 8, bottom: 8, boxShadow: shadow.sm }}
      >
        <Icon as={paused ? PlaySolidIcon : PauseSolidIcon} size={14} />
      </Pressable>
    </Box>
  );
}

function Ends({ color, vertical }: { color: Color; vertical: boolean }) {
  const id = useId().replace(/\W/g, "");
  const ground = colorOf(useColors(), color);
  const end = vertical ? { x2: "0", y2: "1" } : { x2: "1", y2: "0" };
  return (
    <Box fill pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" {...end}>
            <Stop offset="0" stopColor={ground} />
            <Stop offset="0.12" stopColor={ground} stopOpacity="0" />
            <Stop offset="0.88" stopColor={ground} stopOpacity="0" />
            <Stop offset="1" stopColor={ground} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </Box>
  );
}
