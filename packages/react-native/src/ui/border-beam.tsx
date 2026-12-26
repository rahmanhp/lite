import { useState } from "react";
import Animated, { useAnimatedProps, type SharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useLoop } from "@/lib/motion";
import { radiusOf, type Radius } from "@/lib/style";
import { colorOf, useColors, useStill, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type BorderBeamProps = Omit<BoxProps, "children" | "radius"> & {
  /** The corners of the box it is in. */
  radius?: Radius | number;
  /** Seconds for one round. */
  duration?: number;
  /** How thick the light is, in dp. */
  width?: number;
  /** How much of the border it covers, from 0 to 1. */
  length?: number;
  /** Seconds it is ahead, for a second beam in the same box. */
  offset?: number;
  reverse?: boolean;
  color?: Color;
};

const Light = Animated.createAnimatedComponent(Path);
/** The tail in steps, from long and faint to short and bright. */
const TAIL = [1, 0.8, 0.6, 0.4, 0.2];

/** Light that runs around the border of the box it is in. */
export function BorderBeam({ radius = "card", duration = 6, width = 1.5, length = 0.25, offset = 0, reverse = false, color = "link", ...props }: BorderBeamProps) {
  const still = useStill();
  const stroke = colorOf(useColors(), color);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const at = useLoop(true, duration * 1000, { linear: true });
  const [w, h] = [size.width - width, size.height - width];
  const r = Math.max(0, Math.min(radiusOf(radius) - width / 2, w / 2, h / 2));
  const around = 2 * (w + h) - (8 - 2 * Math.PI) * r;
  const arc = (x: number, y: number) => `a${r} ${r} 0 0 1 ${x} ${y}`;
  const path = `M${width / 2 + r} ${width / 2}h${w - 2 * r}${arc(r, r)}v${h - 2 * r}${arc(-r, r)}h${2 * r - w}${arc(-r, -r)}v${2 * r - h}${arc(r, -r)}z`;
  return (
    <Box fill aria-hidden pointerEvents="none" onLayout={(event) => setSize(event.nativeEvent.layout)} {...props}>
      {!still && w > 0 && h > 0 && (
        <Svg width={size.width} height={size.height}>
          {TAIL.map((share) => (
            <Part key={share} at={at} path={path} around={around} length={around * length * share} offset={offset / duration} reverse={reverse} stroke={stroke} width={width} />
          ))}
        </Svg>
      )}
    </Box>
  );
}

type PartProps = { at: SharedValue<number>; path: string; around: number; length: number; offset: number; reverse: boolean; stroke: string; width: number };
function Part({ at, path, around, length, offset, reverse, stroke, width }: PartProps) {
  // All parts share the front of the light.
  const move = useAnimatedProps(() => {
    const front = (at.value + offset) % 1;
    return { strokeDashoffset: reverse ? around * front : length - around * front };
  });
  return <Light animatedProps={move} d={path} stroke={stroke} strokeWidth={width} strokeOpacity={0.35} fill="none" strokeDasharray={[length, around - length]} />;
}
