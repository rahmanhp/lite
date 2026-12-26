import { useId } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import { Faded, type Fade } from "@/lib/fade-mask";
import { useLoop } from "@/lib/motion";
import { alpha, colorOf, useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type GridPatternProps = Omit<BoxProps, "children" | "size"> & {
  /** The side of a square, in dp. */
  size?: number;
  /** Broken lines. */
  dashed?: boolean;
  /** Squares to fill, as [column, row] from the top left. */
  squares?: readonly (readonly [number, number])[];
  /** Lets the filled squares come and go, one after the other. */
  pulse?: boolean;
  fade?: Fade;
  color?: Color;
};

/** A grid of thin lines behind something. Put it first in its box. */
export function GridPattern({ size = 40, dashed = false, squares = [], pulse = false, fade = "edges", color = "line", style, ...props }: GridPatternProps) {
  const id = useId().replace(/\W/g, "");
  const line = colorOf(useColors(), color);
  return (
    <Box fill aria-hidden pointerEvents="none" style={[{ overflow: "hidden" }, style]} {...props}>
      {squares.map(([column, row], i) => (
        <Square key={`${column}-${row}`} x={column * size} y={row * size} side={size} pulse={pulse} delay={(i * 700) % 2800} />
      ))}
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
            <Path d={`M.5 ${size}V.5H${size}`} fill="none" stroke={line} strokeDasharray={dashed ? "4 4" : undefined} />
          </Pattern>
        </Defs>
        <Faded fade={fade}>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Faded>
      </Svg>
    </Box>
  );
}

function Square({ x, y, side, pulse, delay }: { x: number; y: number; side: number; pulse: boolean; delay: number }) {
  const ink = alpha(useColors().link, 0.12);
  const at = useLoop(pulse, 2000, { back: true, delay });
  const fade = useAnimatedStyle(() => ({ opacity: 1 - 0.7 * at.value }));
  return <Animated.View style={[{ position: "absolute", left: x + 1, top: y + 1, width: side - 1, height: side - 1, backgroundColor: ink }, fade]} />;
}
