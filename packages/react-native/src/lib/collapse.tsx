import { useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { runOnJS, useAnimatedReaction, useAnimatedStyle } from "react-native-reanimated";
import { useMoving } from "./motion";

/** Opens and closes its content by height. Closed content is not on the screen, nor there for screen readers. */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  const [height, setHeight] = useState<number>();
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const progress = useMoving(open ? 1 : 0);
  useAnimatedReaction(
    () => progress.value === 0,
    (closed, before) => {
      if (closed && before === false) runOnJS(setMounted)(false);
    },
  );
  const style = useAnimatedStyle(() =>
    progress.value === 1 ? { height: undefined, opacity: 1 } : { height: height === undefined ? 0 : height * progress.value, opacity: progress.value },
  );
  if (!mounted) return null;
  return (
    <Animated.View style={[styles.clip, style]} aria-hidden={!open || undefined}>
      <View style={progressStyle(height)} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ clip: { overflow: "hidden" }, free: { position: "absolute", left: 0, right: 0, top: 0 }, flow: { flexShrink: 0 } });
/** Measured once outside the flow, so the first opening has a height to go to. */
const progressStyle = (height: number | undefined) => (height === undefined ? styles.free : styles.flow);
