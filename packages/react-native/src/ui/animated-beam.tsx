import { useCallback, useEffect, useState, type ComponentRef, type RefObject } from "react";
import type { View } from "react-native";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useLoop } from "@/lib/motion";
import { colorOf, useColors, useStill, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

type Place = RefObject<ComponentRef<typeof View> | null>;

export type AnimatedBeamProps = Omit<BoxProps, "children"> & {
  /** The box around both ends. Put the beam in it, before the things it connects. */
  container: Place;
  from: Place;
  to: Place;
  /** How far the line bends, in dp. Negative bends it down. */
  curve?: number;
  /** Seconds for one trip of the light. */
  duration?: number;
  /** Seconds before the first trip. */
  delay?: number;
  /** The light goes from `to` back to `from`. */
  reverse?: boolean;
  color?: Color;
};

type Point = { x: number; y: number };
const Light = Animated.createAnimatedComponent(Path);
const TAIL = 0.3;

const centerIn = (container: ComponentRef<typeof View>, view: ComponentRef<typeof View>) =>
  new Promise<Point>((done) => container.measureInWindow((left, top) => view.measureInWindow((x, y, width, height) => done({ x: x - left + width / 2, y: y - top + height / 2 }))));

/** A line between two things on the screen, with light that runs along it. It follows them when the box changes size. */
export function AnimatedBeam({ container, from, to, curve = 0, duration = 3, delay = 0, reverse = false, color = "link", style, ...props }: AnimatedBeamProps) {
  const colors = useColors();
  const still = useStill();
  const [ends, setEnds] = useState<[Point, Point] | null>(null);
  const at = useLoop(ends !== null, duration * 1000, { delay: delay * 1000 });

  const measure = useCallback(async () => {
    const [box, a, b] = [container.current, from.current, to.current];
    if (box && a && b) setEnds(await Promise.all([centerIn(box, a), centerIn(box, b)]));
  }, [container, from, to]);
  useEffect(() => {
    // After the first layout: the ends come later in the box than the beam.
    const frame = requestAnimationFrame(() => void measure());
    return () => cancelAnimationFrame(frame);
  }, [measure]);

  const line = ends && bend(ends[0], ends[1], curve);
  const length = line?.length ?? 1;
  const tail = useAnimatedProps(() => ({ strokeDashoffset: length * (TAIL - (reverse ? 1 - at.value : at.value) * (1 + TAIL)) }));
  const head = useAnimatedProps(() => ({ strokeDashoffset: length * (0.12 - (reverse ? 1 - at.value : at.value) * (1 + TAIL)) }));
  const stroke = colorOf(colors, color);
  return (
    <Box fill aria-hidden pointerEvents="none" onLayout={() => void measure()} style={style} {...props}>
      <Svg width="100%" height="100%">
        {line && (
          <>
            <Path d={line.path} stroke={colors.line} strokeWidth={1.5} fill="none" />
            {!still && (
              <>
                {/* A long soft tail and a short bright head. Outside its trip the light stands before the start of the line. */}
                <Light animatedProps={tail} d={line.path} stroke={stroke} strokeOpacity={0.35} strokeWidth={2} fill="none" strokeDasharray={[length * TAIL, length * 2]} />
                <Light animatedProps={head} d={line.path} stroke={stroke} strokeWidth={2} fill="none" strokeDasharray={[length * 0.12, length * 2]} />
              </>
            )}
          </>
        )}
      </Svg>
    </Box>
  );
}

function bend(a: Point, b: Point, curve: number) {
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - curve };
  let length = 0;
  let last = a;
  for (let i = 1; i <= 20; i++) {
    const t = i / 20;
    const next = { x: (1 - t) ** 2 * a.x + 2 * t * (1 - t) * middle.x + t ** 2 * b.x, y: (1 - t) ** 2 * a.y + 2 * t * (1 - t) * middle.y + t ** 2 * b.y };
    length += Math.hypot(next.x - last.x, next.y - last.y);
    last = next;
  }
  return { path: `M${a.x} ${a.y}Q${middle.x} ${middle.y} ${b.x} ${b.y}`, length: Math.max(1, length) };
}
