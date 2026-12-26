import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { TIMING } from "@/lib/motion";
import { Box } from "./box";
import { Text, type TextProps } from "./text";

export type TextMorphProps = Omit<TextProps, "children"> & { children: string };

const SLIDE = LinearTransition.duration(TIMING.slower.duration);
const IN = FadeIn.duration(TIMING.slow.duration);
const OUT = FadeOut.duration(TIMING.fast.duration);

/** A short text that turns into the next one: letters in both slide to their new place, the others fade in and out. */
export function TextMorph({ children, style, ...look }: TextMorphProps) {
  const count: Record<string, number> = {};
  return (
    <Box row self="start" accessible aria-label={children} aria-live="polite" style={style as object}>
      {[...children].map((letter) => {
        count[letter] = (count[letter] ?? 0) + 1;
        return (
          <Animated.View key={`${letter}${count[letter]}`} layout={SLIDE} entering={IN} exiting={OUT}>
            <Text {...look} role="presentation">
              {letter}
            </Text>
          </Animated.View>
        );
      })}
    </Box>
  );
}
