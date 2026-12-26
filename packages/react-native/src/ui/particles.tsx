import { useMemo, useState } from "react";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useLoop } from "@/lib/motion";
import { colorOf, useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type ParticlesProps = Omit<BoxProps, "children" | "size"> & {
  /** How many. Fewer is calmer, and easier on the battery. */
  quantity?: number;
  /** 1 is a slow drift. */
  speed?: number;
  /** The biggest one, in dp. */
  size?: number;
  color?: Color;
};

type Dot = { x: number; y: number; side: number; opacity: number; vx: number; vy: number };
const ROUND = 90_000;

/** Whole trips around the box, so the round ends where it started. Never standing still in both ways. */
const trips = () => (1 + Math.floor(Math.random() * 3)) * (Math.random() < 0.5 ? -1 : 1);

/** Small dots that drift behind something. Put it first in its box. With reduced motion the dots stand still. */
export function Particles({ quantity = 40, speed = 1, size = 3, color = "link", style, ...props }: ParticlesProps) {
  const ink = colorOf(useColors(), color);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const at = useLoop(room.width > 0 && speed > 0, ROUND / Math.max(speed, 0.01), { linear: true });
  const dots = useMemo(
    () => Array.from({ length: quantity }, (): Dot => ({ x: Math.random(), y: Math.random(), side: (0.3 + Math.random() * 0.7) * size, opacity: 0.25 + Math.random() * 0.6, vx: trips(), vy: trips() })),
    [quantity, size],
  );
  return (
    <Box fill aria-hidden pointerEvents="none" onLayout={(event) => setRoom(event.nativeEvent.layout)} style={[{ overflow: "hidden" }, style]} {...props}>
      {room.width > 0 && dots.map((dot, i) => <Particle key={i} dot={dot} at={at} width={room.width} height={room.height} color={ink} />)}
    </Box>
  );
}

function Particle({ dot, at, width, height, color }: { dot: Dot; at: SharedValue<number>; width: number; height: number; color: string }) {
  const { side, opacity } = dot;
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: ((dot.x + at.value * dot.vx + 4) % 1) * width }, { translateY: ((dot.y + at.value * dot.vy + 4) % 1) * height }],
  }));
  return <Animated.View style={[{ position: "absolute", width: side, height: side, borderRadius: side, backgroundColor: color, opacity }, move]} />;
}
