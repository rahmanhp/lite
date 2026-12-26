import { useEffect, useMemo, useState } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedProps, useSharedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { landSpots, spotOf, type Spot } from "@/lib/land";
import { useLoop } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type GlobeMarker = {
  /** Latitude and longitude, such as [-6.2, 106.8] for Jakarta. */
  location: readonly [number, number];
  /** 0.03 is small, 0.1 is large. */
  size?: number;
};
export type GlobeArc = { from: readonly [number, number]; to: readonly [number, number] };

export type GlobeProps = Omit<BoxProps, "children"> & {
  /** What the globe shows, for screen readers: “Our offices in Jakarta, Berlin and Austin”. */
  "aria-label": string;
  markers?: readonly GlobeMarker[];
  arcs?: readonly GlobeArc[];
  /** Turns by itself. 0 stands still. */
  speed?: number;
  /** The longitude that faces people at first. */
  longitude?: number;
};

const Line = Animated.createAnimatedComponent(Path);
const NONE: never[] = [];
const R = 42;
const LEAN = 0.25;
const ROUND = 35_000;
/** Dots near the edge are smaller and lighter, which makes it round. */
const BANDS = [0, 1, 2, 3];

/** After the earth turned and leaned towards people. */
function turned(spot: Spot, turn: number): Spot {
  "worklet";
  const [x, y, z] = spot;
  const a = x * Math.cos(turn) + z * Math.sin(turn);
  const b = z * Math.cos(turn) - x * Math.sin(turn);
  return [a, y * Math.cos(LEAN) - b * Math.sin(LEAN), y * Math.sin(LEAN) + b * Math.cos(LEAN)];
}
/** A place in the drawing, which is 100 wide. */
function at(spot: Spot): string {
  "worklet";
  return `${Math.round((50 + spot[0] * R) * 10) / 10} ${Math.round((50 - spot[1] * R) * 10) / 10}`;
}

/** A line of no length with round ends is a dot. Behind the earth it is out of sight. */
function dotAt(spot: Spot): string {
  "worklet";
  return spot[2] < 0 ? "M-9 -9" : `M${at(spot)}h.01`;
}

/** The points of a line that rises from one place and comes down at the other. */
function rise({ from, to }: GlobeArc): Spot[] {
  const [a, b] = [spotOf(from), spotOf(to)];
  const angle = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  if (angle < 0.001) return [];
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const [p, q] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
    const up = 1 + 0.12 * angle * Math.sin(t * Math.PI);
    return [(a[0] * p + b[0] * q) * up, (a[1] * p + b[1] * q) * up, (a[2] * p + b[2] * q) * up] as const;
  });
}

/**
 * The earth in small dots, with places and lines between them. It turns slowly and people can drag it to the side. With
 * reduced motion it only moves when they drag it.
 */
export function Globe({ markers = NONE, arcs = NONE, speed = 1, longitude = 105, style, ...props }: GlobeProps) {
  const colors = useColors();
  const [width, setWidth] = useState(300);
  const [held, setHeld] = useState(false);
  /** Where the round by itself starts, and how far people dragged it. */
  const from = useSharedValue((-longitude * Math.PI) / 180);
  const loop = useLoop(!held && speed !== 0, ROUND / Math.max(0.01, Math.abs(speed)), { linear: true });
  const way = Math.sign(speed);
  useEffect(() => {
    from.value = (-longitude * Math.PI) / 180;
  }, [longitude, from]);

  // Only to the side, so that a page with a globe still scrolls.
  const drag = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12])
    .onStart(() => {
      // The loop goes back to 0 while it is held, so what it has turned moves to the start.
      from.value = from.value + loop.value * 2 * Math.PI * way;
      setHeld(true);
    })
    .onChange((event) => {
      from.value = from.value + (event.changeX / width) * Math.PI;
    })
    .onFinalize(() => setHeld(false));

  const lines = useMemo(() => arcs.map(rise), [arcs]);
  const marks = useMemo(() => markers.map(({ location, size = 0.05 }) => ({ spot: spotOf(location), size })), [markers]);
  const turn = { from, loop, way };
  return (
    <GestureDetector gesture={drag}>
      <Box accessible role="img" onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={[{ width: "100%", maxWidth: 480, aspectRatio: 1 }, style]} {...props}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={R} fill={colors.surface} stroke={colors.line} strokeWidth={0.3} />
          {BANDS.map((band) => (
            <Land key={band} band={band} turn={turn} color={colors.fgMuted} />
          ))}
          {lines.map((line, i) => (
            <Arc key={i} line={line} turn={turn} color={colors.link} />
          ))}
          {marks.map((mark, i) => (
            <Mark key={i} {...mark} turn={turn} color={colors.link} />
          ))}
        </Svg>
      </Box>
    </GestureDetector>
  );
}

type Turn = { from: SharedValue<number>; loop: SharedValue<number>; way: number };

function Land({ band, turn: { from, loop, way }, color }: { band: number; turn: Turn; color: string }) {
  const spots = landSpots();
  const dots = useAnimatedProps(() => {
    const turn = from.value + loop.value * 2 * Math.PI * way;
    let d = "";
    for (const spot of spots) {
      const now = turned(spot, turn);
      if (now[2] > 0.04 && Math.min(3, Math.floor(now[2] * 4)) === band) d += dotAt(now);
    }
    return { d: d || "M0 0" };
  });
  return <Line animatedProps={dots} stroke={color} strokeWidth={R * (0.011 + 0.004 * band)} strokeOpacity={0.3 + 0.2 * band} strokeLinecap="round" />;
}

function Arc({ line, turn: { from, loop, way }, color }: { line: Spot[]; turn: Turn; color: string }) {
  const path = useAnimatedProps(() => {
    const turn = from.value + loop.value * 2 * Math.PI * way;
    let d = "";
    let drawing = false;
    for (const spot of line) {
      const now = turned(spot, turn);
      // Hidden where the earth is in front of it.
      if (now[2] < 0 && Math.hypot(now[0], now[1]) < 1) drawing = false;
      else {
        d += `${drawing ? "L" : "M"}${at(now)}`;
        drawing = true;
      }
    }
    return { d: d || "M0 0" };
  });
  return <Line animatedProps={path} stroke={color} strokeWidth={0.5} fill="none" strokeLinecap="round" />;
}

function Mark({ spot, size, turn: { from, loop, way }, color }: { spot: Spot; size: number; turn: Turn; color: string }) {
  // The shared values are read here and not in a helper, or Reanimated would not see that they change.
  const glow = useAnimatedProps(() => ({ d: dotAt(turned(spot, from.value + loop.value * 2 * Math.PI * way)) }));
  const dot = useAnimatedProps(() => ({ d: dotAt(turned(spot, from.value + loop.value * 2 * Math.PI * way)) }));
  return (
    <>
      <Line animatedProps={glow} stroke={color} strokeOpacity={0.2} strokeWidth={R * size * 2.2} strokeLinecap="round" />
      <Line animatedProps={dot} stroke={color} strokeWidth={R * size} strokeLinecap="round" />
    </>
  );
}
