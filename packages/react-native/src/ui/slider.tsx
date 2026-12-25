import { shadow } from "@liteds/tokens-react-native";
import { useRef, useState } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useControlled } from "@/lib/controlled";
import { Box } from "./box";

export type SliderProps = {
  /** One number, or two for a range. */
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  /** Called when the finger lets go. */
  onValueCommit?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** The names of the thumbs for screen readers, in order. */
  thumbLabels: string[];
  /** What a value is read as, such as "40 percent". */
  valueText?: (value: number) => string;
  style?: StyleProp<ViewStyle>;
};

const THUMB = 26;

/** Picks a number, or a range, by dragging. Screen readers change it in steps. */
export function Slider({ value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, disabled, thumbLabels, valueText = String, style }: SliderProps) {
  const [values, setValues] = useControlled(value, defaultValue ?? [min], onValueChange);
  const [width, setWidth] = useState(0);
  const grabbed = useRef(0);
  const latest = useRef(values);
  latest.current = values;
  const span = max - min || 1;
  const room = Math.max(1, width - THUMB);
  const share = (n: number) => (Math.min(max, Math.max(min, n)) - min) / span;

  const put = (index: number, next: number) => {
    const now = latest.current;
    // Steps such as 0.1 leave tails like 0.30000000000000004.
    const stepped = Number((Math.round((next - min) / step) * step + min).toFixed(6));
    const low = index > 0 ? now[index - 1]! : min;
    const high = index < now.length - 1 ? now[index + 1]! : max;
    const fit = Math.min(high, Math.max(low, stepped));
    if (fit === now[index]) return;
    const changed = now.map((n, i) => (i === index ? fit : n));
    latest.current = changed;
    setValues(changed);
  };
  const at = (x: number) => min + ((x - THUMB / 2) / room) * span;
  const nearest = (x: number) => {
    const target = at(x);
    return latest.current.reduce((best, n, i, all) => (Math.abs(n - target) < Math.abs(all[best]! - target) || (n === all[best] && target > n) ? i : best), 0);
  };
  const commit = () => onValueCommit?.(latest.current);
  const pan = Gesture.Pan()
    .enabled(!disabled)
    .runOnJS(true)
    .activeOffsetX([-4, 4])
    .failOffsetY([-12, 12])
    .onBegin((event) => {
      grabbed.current = nearest(event.x);
    })
    .onUpdate((event) => put(grabbed.current, at(event.x)))
    .onEnd(commit);
  const tap = Gesture.Tap()
    .enabled(!disabled)
    .runOnJS(true)
    .onEnd((event) => {
      put(nearest(event.x), at(event.x));
      commit();
    });

  const start = values.length > 1 ? share(values[0]!) : 0;
  const end = share(values[values.length - 1]!);
  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Box h={44} justify="center" style={[disabled && { opacity: 0.5 }, style]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <Box h={4} mx={THUMB / 8} radius="full" bg="muted">
          <Box bg="primary" radius="full" h={4} style={{ position: "absolute", left: start * room, width: (end - start) * room }} />
        </Box>
        {values.map((n, i) => (
          <Box
            key={i}
            size={THUMB}
            radius="full"
            bg="bg"
            accessible
            role="slider"
            aria-label={thumbLabels[i]}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={n}
            aria-valuetext={valueText(n)}
            aria-disabled={disabled}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(event) => {
              if (disabled) return;
              put(i, n + (event.nativeEvent.actionName === "increment" ? 1 : -1) * Math.max(step, span / 20));
              commit();
            }}
            border="line"
            style={{ position: "absolute", left: share(n) * room, boxShadow: shadow.sm }}
          />
        ))}
      </Box>
    </GestureDetector>
  );
}
