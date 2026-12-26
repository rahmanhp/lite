import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { Enter } from "@/lib/enter";
import { useLoop } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

function Dot({ delay }: { delay: number }) {
  const colors = useColors();
  const at = useLoop(true, 600, { back: true, delay });
  const bounce = useAnimatedStyle(() => ({ opacity: 0.4 + 0.6 * at.value, transform: [{ translateY: -3 * at.value }] }));
  return <Animated.View style={[{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.fgMuted }, bounce]} />;
}

export type TypingIndicatorProps = Omit<BoxProps, "children"> & { /** Text next to the dots, such as "Thinking". */ label?: string };

/** Three dots in a bubble. They wait 300 ms, so a fast reply never makes them flash. */
export function TypingIndicator({ label, "aria-label": name = "Typing", ...props }: TypingIndicatorProps) {
  return (
    <Enter delay={300} distance={0} style={{ alignSelf: "flex-start" }}>
      <Box row align="center" gap={2.5} h={40} px={3.5} radius={20} bg="muted" accessible role="status" aria-label={label ?? name} aria-live="polite" {...props}>
        <Box row gap={1}>
          <Dot delay={0} />
          <Dot delay={150} />
          <Dot delay={300} />
        </Box>
        {label && (
          <Text variant="small" color="fgMuted">
            {label}
          </Text>
        )}
      </Box>
    </Enter>
  );
}
