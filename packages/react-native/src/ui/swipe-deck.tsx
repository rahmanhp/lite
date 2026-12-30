import { ArrowCounterClockwiseStrokeIcon, CancelStrokeIcon, HeartSolidIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useState, type ReactNode } from "react";
import { AccessibilityInfo, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { content } from "@/lib/content";
import { fill } from "@/lib/fill";
import { SPRING, TIMING } from "@/lib/motion";
import { useColors, useStill } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { left: "No", right: "Yes", undo: "Undo", remaining: "{count} left", done: "That was the last one", chose: "{name}: {choice}" };

export type SwipeSide = "left" | "right";
export type SwipeCard = {
  id: string;
  /** The name, read out with the choice. */
  label: string;
  content: ReactNode;
};
export type SwipeDeckProps = Omit<BoxProps, "children"> & {
  /** What people decide about, such as "Photos to keep". */
  "aria-label": string;
  cards: readonly SwipeCard[];
  onSwipe?: (card: SwipeCard, side: SwipeSide) => void;
  onUndo?: (card: SwipeCard) => void;
  /** Shown when all cards are gone. */
  empty?: ReactNode;
  /** The icons of the two buttons: a cross and a heart if left out. */
  icons?: { left: ReactNode; right: ReactNode };
  /** The height of the cards, in dp. */
  height?: number;
  labels?: Partial<typeof LABELS>;
};
/** How far a card goes before it counts, in dp. */
const FAR = 96;

/** One card at a time, thrown left or right to decide. The buttons do the same. */
export function SwipeDeck({ cards, onSwipe, onUndo, empty, icons, height = 320, labels, ...props }: SwipeDeckProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const still = useStill();
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(0);
  const x = useSharedValue(0);
  const left = Math.max(0, cards.length - at);
  const decide = (side: SwipeSide) => {
    const card = cards[at];
    if (!card) return;
    x.value = 0;
    setAt(at + 1);
    AccessibilityInfo.announceForAccessibility(`${fill(l.chose, { name: card.label, choice: l[side] })}. ${left > 1 ? fill(l.remaining, { count: left - 1 }) : l.done}`);
    onSwipe?.(card, side);
  };
  const fling = (side: SwipeSide) => {
    "worklet";
    if (still) return runOnJS(decide)(side);
    x.value = withTiming((side === "left" ? -1 : 1) * width * 1.2, TIMING.slow, (done) => {
      if (done) runOnJS(decide)(side);
    });
  };
  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-16, 16])
    .onUpdate((event) => {
      x.value = event.translationX;
    })
    .onEnd((event, success) => {
      const side = event.translationX < 0 ? "left" : "right";
      const fast = Math.abs(event.velocityX) > 700 && event.velocityX * event.translationX > 0;
      if (success && (Math.abs(event.translationX) > FAR || fast)) fling(side);
      else x.value = withSpring(0, SPRING.snappy);
    });
  const undo = () => {
    const card = cards[at - 1];
    if (!card) return;
    setAt(at - 1);
    onUndo?.(card);
  };
  const round = (side: SwipeSide, icon: ReactNode) => (
    <Pressable size={56} align="center" justify="center" radius="full" border bg="bg" pressedBg="muted" disabled={left === 0} aria-label={l[side]} onPress={() => fling(side)}>
      {content(icon, { iconSize: 24 }, side === "left" ? colors.fg : colors.danger)}
    </Pressable>
  );
  return (
    <Box gap={4} role="region" {...props}>
      <Box style={{ height: height + 16 }}>
        {left === 0 ? (
          <Box flex align="center" justify="center" radius="card" border p={6}>
            {content(empty ?? l.done, { variant: "small", align: "center" }, colors.fgMuted)}
          </Box>
        ) : (
          cards
            .slice(at, at + 3)
            .map((card, depth) => <Card key={card.id} card={card} depth={depth} x={x} height={height} gesture={pan} labels={l} />)
            .reverse()
        )}
      </Box>
      <Box row align="center" justify="center" gap={4}>
        {round("left", icons?.left ?? <CancelStrokeIcon />)}
        <Button variant="ghost" size="sm" disabled={at === 0} onPress={undo}>
          <ArrowCounterClockwiseStrokeIcon />
          {l.undo}
        </Button>
        {round("right", icons?.right ?? <HeartSolidIcon />)}
      </Box>
      <Text variant="caption" color="fgMuted" align="center" tabular>
        {left > 0 ? fill(l.remaining, { count: left }) : ""}
      </Text>
    </Box>
  );
}

function Card({ card, depth, x, height, gesture, labels: l }: { card: SwipeCard; depth: number; x: SharedValue<number>; height: number; gesture: ReturnType<typeof Gesture.Pan>; labels: typeof LABELS }) {
  const colors = useColors();
  const top = depth === 0;
  // The cards behind come forward while the first one leaves.
  const move = useAnimatedStyle(() => {
    if (top) return { transform: [{ translateX: x.value }, { translateY: 0 }, { rotate: `${x.value / 24}deg` }, { scale: 1 }] };
    const back = depth - Math.min(1, Math.abs(x.value) / FAR / 2);
    return { transform: [{ translateX: 0 }, { translateY: back * 8 }, { rotate: "0deg" }, { scale: 1 - back * 0.04 }] };
  });
  const no = useAnimatedStyle(() => ({ opacity: top ? interpolate(x.value, [-FAR, -20], [1, 0], "clamp") : 0 }));
  const yes = useAnimatedStyle(() => ({ opacity: top ? interpolate(x.value, [20, FAR], [0, 1], "clamp") : 0 }));
  const face = (
    <Animated.View aria-hidden={!top} style={[{ position: "absolute", left: 0, right: 0, top: 0, height, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg, boxShadow: top ? shadow.md : undefined }, move]}>
      <Box flex radius="card" style={{ overflow: "hidden" }}>
        {card.content}
      </Box>
      {[
        [l.left, no, "bg", "fg", { right: 16 }] as const,
        [l.right, yes, "dangerSolid", "primaryFg", { left: 16 }] as const,
      ].map(([word, fade, bg, fg, side]) => (
        <Animated.View key={word} aria-hidden style={[{ position: "absolute", top: 16 }, side, fade]}>
          <Box px={3} py={1} radius="md" border bg={bg}>
            <Text weight="semibold" color={fg}>
              {word}
            </Text>
          </Box>
        </Animated.View>
      ))}
    </Animated.View>
  );
  return top ? <GestureDetector gesture={gesture}>{face}</GestureDetector> : face;
}
