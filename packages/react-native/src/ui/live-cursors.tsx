import { useRef, useState } from "react";
import { StyleSheet, View, type GestureResponderEvent } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { personColor, type PersonColor } from "@/lib/data";
import { Enter } from "@/lib/enter";
import { useMoving } from "@/lib/motion";
import type { ViewRef } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

export type LiveCursor = {
  id: string;
  name: string;
  /** From 0 to 100, so a cursor is at the same place on every screen. */
  x: number;
  y: number;
  color?: PersonColor;
  /** A short message next to the cursor, in place of the name. */
  message?: string;
};
export type LiveCursorsProps = BoxProps & {
  /** The cursors of the others. */
  cursors: readonly LiveCursor[];
  /** Where this person's finger is, from 0 to 100, or `null` when it lets go. Send it to the others, about ten times a second. */
  onMove?: (point: { x: number; y: number } | null) => void;
};
const share = (part: number, all: number) => Math.round(Math.min(100, Math.max(0, (part / all) * 100)) * 10) / 10;

/** Shows where the others point on the same page. Put the page in it. The cursors glide between the places they get. Screen readers skip them: use a PresenceBar to say who is here. */
export function LiveCursors({ cursors, onMove, children, ...props }: LiveCursorsProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const box = useRef<ViewRef>(null);
  const corner = useRef({ x: 0, y: 0 });
  const point = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
    if (size.width > 0) onMove?.({ x: share(pageX - corner.current.x, size.width), y: share(pageY - corner.current.y, size.height) });
  };
  return (
    <Box
      ref={box}
      collapsable={false}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      onTouchStart={(event) => {
        box.current?.measureInWindow((x, y) => {
          corner.current = { x, y };
          point(event);
        });
      }}
      onTouchMove={point}
      onTouchEnd={() => onMove?.(null)}
      onTouchCancel={() => onMove?.(null)}
      {...props}
    >
      {children}
      <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
        {size.width > 0 && cursors.map((cursor, i) => <Cursor key={cursor.id} cursor={cursor} color={personColor(cursor.color, i)} x={(cursor.x / 100) * size.width} y={(cursor.y / 100) * size.height} />)}
      </View>
    </Box>
  );
}

function Cursor({ cursor, color, x, y }: { cursor: LiveCursor; color: string; x: number; y: number }) {
  const left = useMoving(x, "normal");
  const top = useMoving(y, "normal");
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: left.value }, { translateY: top.value }] }));
  // On the right the label goes to the other side of the arrow, to stay in view.
  const flip = cursor.x > 65;
  return (
    <Animated.View style={[{ position: "absolute", left: 0, top: 0 }, move]}>
      <Enter distance={0}>
        <Svg width={20} height={20} viewBox="0 0 20 20">
          <Path d="M2.2 1.2 17.4 8c.9.4.8 1.7-.1 2l-6 1.7-2.7 5.7c-.4.9-1.7.8-2-.2L1 2.5c-.2-.8.5-1.6 1.2-1.3Z" fill={color} stroke="#fff" strokeWidth={1.25} />
        </Svg>
        <View style={{ position: "absolute", top: 16, width: 180, alignItems: flip ? "flex-end" : "flex-start", ...(flip ? { right: 16 } : { left: 16 }) }}>
          <Box px={2} py={0.5} radius="md" style={{ backgroundColor: color, [flip ? "borderTopRightRadius" : "borderTopLeftRadius"]: 0 }}>
            <Text variant="caption" weight="medium" color="#ffffff" numberOfLines={cursor.message ? 3 : 1}>
              {cursor.message ?? cursor.name}
            </Text>
          </Box>
        </View>
      </Enter>
    </Animated.View>
  );
}
