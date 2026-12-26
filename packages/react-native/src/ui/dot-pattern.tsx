import { useId, useState } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Defs, Pattern, Rect } from "react-native-svg";
import { Faded, type Fade } from "@/lib/fade-mask";
import { useLoop } from "@/lib/motion";
import { colorOf, useColors, useStill, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type { Fade };
export type DotPatternProps = Omit<BoxProps, "children" | "gap" | "size"> & {
  /** From one dot to the next, in dp. */
  gap?: number;
  /** How wide a dot is, in dp. */
  size?: number;
  fade?: Fade;
  color?: Color;
  /** A band of light that passes over the dots. */
  shine?: boolean;
};

/** A field of dots behind something. Put it first in its box. */
export function DotPattern({ gap = 16, size = 2, fade = "edges", color = "lineStrong", shine = false, style, ...props }: DotPatternProps) {
  const still = useStill();
  const [width, setWidth] = useState(0);
  const at = useLoop(shine && width > 0, 5000, { linear: true });
  return (
    <Box fill aria-hidden pointerEvents="none" onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={[{ overflow: "hidden" }, style]} {...props}>
      <Dots gap={gap} size={size} fade={fade} color={color} />
      {shine && !still && width > 0 && [120, 72, 32].map((band) => <Band key={band} at={at} band={band} width={width} gap={gap} size={size} fade={fade} />)}
    </Box>
  );
}

function Dots({ gap, size, fade, color, opacity }: { gap: number; size: number; fade: Fade; color: Color; opacity?: number }) {
  const id = useId().replace(/\W/g, "");
  const ink = colorOf(useColors(), color);
  return (
    <Svg width="100%" height="100%" opacity={opacity}>
      <Defs>
        <Pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
          <Circle cx={gap / 2} cy={gap / 2} r={size / 2} fill={ink} />
        </Pattern>
      </Defs>
      <Faded fade={fade}>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Faded>
    </Svg>
  );
}

/** A window that moves over a second field of dots, which itself stays where it is. */
function Band({ at, band, width, ...dots }: { at: ReturnType<typeof useLoop>; band: number; width: number; gap: number; size: number; fade: Fade }) {
  const [start, way] = [-120 - band / 2, width + 240];
  const window = useAnimatedStyle(() => ({ transform: [{ translateX: start + at.value * way }] }));
  const back = useAnimatedStyle(() => ({ transform: [{ translateX: -start - at.value * way }] }));
  return (
    <Animated.View style={[{ position: "absolute", top: 0, bottom: 0, left: 0, width: band, overflow: "hidden" }, window]}>
      <Animated.View style={[{ width, height: "100%" }, back]}>
        <Dots {...dots} color="link" opacity={0.45} />
      </Animated.View>
    </Animated.View>
  );
}
