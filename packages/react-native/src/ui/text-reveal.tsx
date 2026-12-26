import { useRef, type ComponentRef } from "react";
import type { View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { Enter } from "@/lib/enter";
import { useSeen } from "@/lib/effects";
import { useStill } from "@/lib/theme";
import { Box } from "./box";
import { Text, type TextProps } from "./text";

export type TextRevealProps = Omit<TextProps, "children"> & {
  children: string;
  /** Milliseconds between two words. */
  stagger?: number;
  /** How far a list is scrolled, from `useScrollProgress`. The words then get their color while people scroll. */
  progress?: SharedValue<number>;
};

const JUSTIFY = { left: "start", center: "center", right: "end" } as const;

/** Text that shows up word by word. Screen readers get the whole text at once. */
export function TextReveal({ children, stagger = 50, progress, align = "left", style, ...look }: TextRevealProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const seen = useSeen(ref);
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <Box ref={ref} row wrap justify={JUSTIFY[align]} accessible aria-label={children} style={style as object}>
      {words.map((word, i) => {
        const text = (
          <Text {...look} role="presentation">
            {i < words.length - 1 ? `${word} ` : word}
          </Text>
        );
        if (progress) {
          return (
            <Lit key={i} progress={progress} index={i} count={words.length}>
              {text}
            </Lit>
          );
        }
        return seen ? (
          <Enter key={i} delay={i * stagger} distance={14}>
            {text}
          </Enter>
        ) : (
          <Box key={i} style={{ opacity: 0 }}>
            {text}
          </Box>
        );
      })}
    </Box>
  );
}

/** Starts at 0.6, so that the words that still wait can be read. */
function Lit({ progress, index, count, children }: { progress: SharedValue<number>; index: number; count: number; children: React.ReactNode }) {
  const still = useStill();
  const light = useAnimatedStyle(() => ({ opacity: still ? 1 : 0.6 + 0.4 * Math.min(1, Math.max(0, progress.value * count - index)) }));
  return <Animated.View style={light}>{children}</Animated.View>;
}
