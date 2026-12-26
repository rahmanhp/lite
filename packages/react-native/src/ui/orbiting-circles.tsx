import { Children, createContext, useContext, useState, type ReactNode } from "react";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { useLoop } from "@/lib/motion";
import { Box, type BoxProps } from "./box";

const StageContext = createContext(0);

export type OrbitingCirclesProps = BoxProps & {
  /** What stands in the middle, such as a logo. */
  center?: ReactNode;
};

/** The square stage of the orbits. Put one or more OrbitRing in it. */
export function OrbitingCircles({ center, style, children, ...props }: OrbitingCirclesProps) {
  const [width, setWidth] = useState(0);
  return (
    <StageContext.Provider value={width}>
      <Box align="center" justify="center" onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={[{ width: "100%", maxWidth: 384, aspectRatio: 1 }, style]} {...props}>
        {width > 0 && children}
        {center}
      </Box>
    </StageContext.Provider>
  );
}

export type OrbitRingProps = {
  /** From the middle to the ring, as a share of the width of the stage: up to 45. */
  radius?: number;
  /** Seconds for one round. */
  duration?: number;
  reverse?: boolean;
  /** Draws the ring. */
  line?: boolean;
  children?: ReactNode;
};

/** One orbit. Its children stand at the same distance from each other, stay upright and go round. */
export function OrbitRing({ radius = 40, duration = 24, reverse = false, line = true, children }: OrbitRingProps) {
  const reach = (useContext(StageContext) * radius) / 100;
  const at = useLoop(true, duration * 1000, { linear: true });
  const items = Children.toArray(children);
  return (
    <Box fill align="center" justify="center" pointerEvents="box-none">
      {line && <Box aria-hidden pointerEvents="none" size={reach * 2} radius="full" border style={{ position: "absolute" }} />}
      {items.map((item, i) => (
        <Satellite key={i} at={at} from={i / items.length} reach={reach} way={reverse ? -1 : 1}>
          {item}
        </Satellite>
      ))}
    </Box>
  );
}

function Satellite({ at, from, reach, way, children }: { at: SharedValue<number>; from: number; reach: number; way: number; children: ReactNode }) {
  const move = useAnimatedStyle(() => {
    const angle = (from + way * at.value) * 2 * Math.PI;
    return { transform: [{ translateX: Math.cos(angle) * reach }, { translateY: Math.sin(angle) * reach }] };
  });
  return <Animated.View style={[{ position: "absolute" }, move]}>{children}</Animated.View>;
}
