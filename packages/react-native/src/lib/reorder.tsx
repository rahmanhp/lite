import { shadow } from "@liteds/tokens-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { SPRING, TIMING } from "./motion";
import { useColors } from "./theme";

/** The dots people drag a row by. */
export type HandleProps = { label: string; children: ReactNode };
type Drag = { index: number; to: number };
export type ReorderProps<T> = {
  items: T[];
  keyOf: (item: T) => string;
  onOrder: (items: T[]) => void;
  /** Between the rows, in dp. */
  gap?: number;
  disabled?: boolean;
  /** Read after a move with a screen reader. */
  moved: (place: number, count: number) => string;
  up?: string;
  down?: string;
  /** Draws a row. Put `handle(...)` around the part that starts a drag. */
  children: (item: T, index: number, handle: (props: HandleProps) => ReactNode, dragging: boolean) => ReactNode;
};

/** Rows that people put in another order: drag the handle, or use the actions "Move up" and "Move down" of a screen reader. */
export function Reorder<T>({ items, keyOf, onOrder, gap = 0, disabled, moved, up = "Move up", down = "Move down", children }: ReorderProps<T>) {
  const heights = useRef(new Map<string, number>());
  const offset = useSharedValue(0);
  const [drag, setDrag] = useState<Drag | null>(null);
  const now = useRef<Drag | null>(null);
  const height = (index: number) => (heights.current.get(keyOf(items[index]!)) ?? 0) + gap;
  const change = (next: Drag | null) => {
    if (now.current?.index === next?.index && now.current?.to === next?.to) return;
    now.current = next;
    setDrag(next);
  };
  const put = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onOrder(next);
  };
  /** The place whose middle the dragged row has passed. */
  const target = (index: number, moved: number) => {
    let to = index;
    let left = moved;
    while (left > 0 && to < items.length - 1 && left > height(to + 1) / 2) left -= height((to += 1));
    while (left < 0 && to > 0 && -left > height(to - 1) / 2) left += height((to -= 1));
    return to;
  };
  const shift = (index: number) => {
    if (!drag || index === drag.index) return 0;
    if (index > drag.index && index <= drag.to) return -height(drag.index);
    if (index < drag.index && index >= drag.to) return height(drag.index);
    return 0;
  };
  return (
    <View style={{ gap }}>
      {items.map((item, index) => {
        const dragging = drag?.index === index;
        const handle = ({ label, children: grip }: HandleProps) => {
          const pan = Gesture.Pan()
            .enabled(!disabled)
            .runOnJS(true)
            .minDistance(0)
            .onStart(() => {
              offset.value = 0;
              change({ index, to: index });
            })
            .onUpdate((event) => {
              offset.value = event.translationY;
              change({ index, to: target(index, event.translationY) });
            })
            .onFinalize(() => {
              const last = now.current;
              if (!last) return;
              change(null);
              if (last.to === last.index) offset.value = withSpring(0, SPRING.snappy);
              else offset.value = 0;
              put(last.index, last.to);
            });
          const step = (by: number) => {
            const to = index + by;
            if (to < 0 || to >= items.length) return;
            put(index, to);
            AccessibilityInfo.announceForAccessibility(moved(to + 1, items.length));
          };
          return (
            <GestureDetector gesture={pan}>
              <View
                accessible
                role="button"
                aria-label={label}
                aria-disabled={disabled}
                accessibilityActions={[
                  { name: "up", label: up },
                  { name: "down", label: down },
                ]}
                onAccessibilityAction={(event) => step(event.nativeEvent.actionName === "up" ? -1 : 1)}
                style={{ minWidth: 36, minHeight: 44, alignItems: "center", justifyContent: "center" }}
              >
                {grip}
              </View>
            </GestureDetector>
          );
        };
        return (
          <Row key={keyOf(item)} dragging={dragging} active={drag !== null} shift={shift(index)} offset={offset} onHeight={(value) => heights.current.set(keyOf(item), value)}>
            {children(item, index, handle, dragging)}
          </Row>
        );
      })}
    </View>
  );
}

function Row({ dragging, active, shift, offset, onHeight, children }: { dragging: boolean; active: boolean; shift: number; offset: SharedValue<number>; onHeight: (height: number) => void; children: ReactNode }) {
  const colors = useColors();
  const y = useSharedValue(0);
  useEffect(() => {
    // After the drop the rows are already in their new places, so they must not glide back.
    y.value = active ? withTiming(shift, TIMING.normal) : 0;
  }, [shift, active, y]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: dragging ? offset.value : y.value }] }));
  return (
    <Animated.View onLayout={(event) => onHeight(event.nativeEvent.layout.height)} style={[dragging && { zIndex: 1, backgroundColor: colors.bg, borderRadius: 8, boxShadow: shadow.lg }, move]}>
      {children}
    </Animated.View>
  );
}

/** Six dots, for a handle. */
export function Grip() {
  const colors = useColors();
  const dot = { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.fgMuted };
  return (
    <View style={{ width: 9, height: 15, flexDirection: "row", flexWrap: "wrap", gap: 3 }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={dot} />
      ))}
    </View>
  );
}
