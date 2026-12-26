import { primitives } from "@liteds/tokens-react-native";
import { useEffect, useMemo, useState } from "react";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { useStill } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button, type ButtonProps } from "./button";

const COLORS = [primitives.blue500, primitives.cyan400, primitives.green500, primitives.amber400, primitives.red500];
const LIFE = 2.6;
/** The air slows them down, and they fall. */
const DRAG = 2.2;
const FALL = 900;

export type ConfettiOptions = {
  /** Where it starts, in dp in its box. The default is the middle, a little above the bottom. */
  x?: number;
  y?: number;
  count?: number;
  /** How wide it opens, in degrees. */
  spread?: number;
  /** The default is five Lite colors. */
  colors?: string[];
};

export type ConfettiProps = Omit<BoxProps, "children"> &
  ConfettiOptions & {
    /** Throws it each time this number goes up. 0 throws nothing. */
    fire: number;
  };

/**
 * Throws confetti over the box it is in, once for each `fire`. Put it last in the screen. Nobody can tap or hear it, and
 * with reduced motion nothing happens, so always say what went well in words too.
 */
export function Confetti({ fire, x, y, count = 70, spread = 70, colors = COLORS, ...props }: ConfettiProps) {
  const still = useStill();
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <Box fill aria-hidden pointerEvents="none" onLayout={(event) => setSize(event.nativeEvent.layout)} {...props}>
      {fire > 0 && !still && <Burst key={fire} x={x ?? size.width / 2} y={y ?? size.height * 0.8} count={count} spread={spread} colors={colors} />}
    </Box>
  );
}

type Bit = { vx: number; vy: number; turn: number; spin: number; flip: number; w: number; h: number; round: boolean; color: string };

function Burst({ x, y, count, spread, colors }: Required<ConfettiOptions>) {
  const [over, setOver] = useState(false);
  const age = useSharedValue(0);
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i): Bit => {
        const way = ((-90 + (Math.random() - 0.5) * spread) * Math.PI) / 180;
        const force = 480 + Math.random() * 620;
        return {
          vx: Math.cos(way) * force,
          vy: Math.sin(way) * force,
          turn: Math.random() * 360,
          spin: (Math.random() - 0.5) * 800,
          flip: Math.random() * Math.PI * 2,
          w: 6 + Math.random() * 5,
          h: 8 + Math.random() * 6,
          round: i % 4 === 0,
          color: colors[i % colors.length]!,
        };
      }),
    // One burst keeps its bits; a new one is a new component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    age.value = withTiming(LIFE, { duration: LIFE * 1000, easing: Easing.linear });
    const timer = setTimeout(() => setOver(true), LIFE * 1000);
    return () => clearTimeout(timer);
  }, [age]);
  if (over) return null;
  return bits.map((bit, i) => <Piece key={i} bit={bit} age={age} x={x} y={y} />);
}

function Piece({ bit, age, x, y }: { bit: Bit; age: SharedValue<number>; x: number; y: number }) {
  const move = useAnimatedStyle(() => {
    const t = age.value;
    const slowed = (1 - Math.exp(-DRAG * t)) / DRAG;
    return {
      opacity: Math.min(1, (LIFE - t) * 2),
      transform: [
        { translateX: bit.vx * slowed + 5 * (Math.cos(bit.flip) - Math.cos(t * 5 + bit.flip)) },
        { translateY: (FALL / DRAG) * t + (bit.vy - FALL / DRAG) * slowed },
        { rotate: `${bit.turn + bit.spin * t}deg` },
        { scaleX: Math.cos(t * 8 + bit.flip) },
      ],
    };
  });
  const height = bit.round ? bit.w : bit.h;
  return (
    <Animated.View
      style={[{ position: "absolute", left: x - bit.w / 2, top: y - height / 2, width: bit.w, height, borderRadius: bit.round ? bit.w : 1, backgroundColor: bit.color }, move]}
    />
  );
}

export type ConfettiButtonProps = ButtonProps & { options?: ConfettiOptions };

/** A button that throws confetti from itself. */
export function ConfettiButton({ options, onPress, self = "start", ...props }: ConfettiButtonProps) {
  const [fire, setFire] = useState(0);
  const [width, setWidth] = useState(0);
  return (
    <Box self={self} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ zIndex: 1 }}>
      <Button
        onPress={(event) => {
          setFire((n) => n + 1);
          onPress?.(event);
        }}
        {...props}
      />
      <Confetti fire={fire} x={width / 2} y={0} {...options} />
    </Box>
  );
}
