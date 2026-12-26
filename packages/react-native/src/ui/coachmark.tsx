import { shadow } from "@liteds/tokens-react-native";
import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { Modal, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { Enter } from "@/lib/enter";
import { fill } from "@/lib/fill";
import { useMoving } from "@/lib/motion";
import { useInsets } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import type { ViewRef } from "@/lib/trigger";
import { Box } from "./box";
import { Button } from "./button";
import { Text } from "./text";

const LABELS = { back: "Back", next: "Next", done: "Done", skip: "Skip the tour", progress: "{step} of {total}" };

export type CoachmarkStep = {
  /** The view to point at: a ref to it. The view has to be on the screen; scroll to it in `onStepChange`. */
  target: RefObject<ViewRef | null>;
  title: string;
  description: ReactNode;
};
export type CoachmarkProps = {
  steps: readonly CoachmarkStep[];
  open: boolean;
  /** Called with `false` when people finish the tour or leave it. */
  onOpenChange: (open: boolean) => void;
  /** The step to show, from 0. */
  step?: number;
  onStepChange?: (step: number) => void;
  /** Called only when people reach the end. */
  onComplete?: () => void;
  labels?: Partial<typeof LABELS>;
};
/** The space between the view and the edge of its light, in dp. */
const GAP = 6;
const ROUND = 12;
const Shape = Animated.createAnimatedComponent(Path);

/** A short tour of a screen: the screen goes dark, one view stays lit, and a card next to it says what it is for. */
export function Coachmark(props: CoachmarkProps) {
  return props.open ? <Tour {...props} /> : null;
}

function Tour({ steps, onOpenChange, step: stepProp, onStepChange, onComplete, labels }: CoachmarkProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const insets = useInsets();
  const window = useWindowDimensions();
  const [index, setIndex] = useControlled(stepProp, 0, onStepChange);
  const [lit, setLit] = useState<{ x: number; y: number; width: number; height: number }>();
  const [height, setHeight] = useState(180);
  const step = steps[index];
  useEffect(() => {
    // After a scroll to the view, its place is right a moment later.
    const measure = () => step?.target.current?.measureInWindow((x, y, w, h) => setLit({ x: x - GAP, y: y - GAP, width: w + 2 * GAP, height: h + 2 * GAP }));
    measure();
    const timer = setTimeout(measure, 350);
    return () => clearTimeout(timer);
  }, [step, window.width, window.height]);
  if (!step) return null;
  const close = () => onOpenChange(false);
  const last = index === steps.length - 1;
  const below = lit ? lit.y + lit.height + 12 : window.height / 2;
  const fits = below + height < window.height - insets.bottom - 8;
  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      {lit && <Light {...lit} screen={window} color={colors.materialScrim} />}
      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingHorizontal: 16 }]}>
        <Enter key={index} style={{ position: "absolute", left: 16, right: 16, alignItems: "center", ...(fits || !lit ? { top: below } : { bottom: window.height - lit.y + 12 }) }}>
          <View role="dialog" aria-modal aria-label={step.title} onLayout={(event) => setHeight(event.nativeEvent.layout.height)} style={{ width: "100%", maxWidth: 360, padding: 16, gap: 12, borderRadius: 12, backgroundColor: colors.bg, boxShadow: shadow.lg }}>
            <Box gap={1}>
              <Text variant="h6">{step.title}</Text>
              {content(step.description, { variant: "small" }, colors.fgMuted)}
            </Box>
            <Box row align="center" justify="between" gap={2}>
              <Text variant="caption" color="fgMuted" tabular>
                {fill(l.progress, { step: index + 1, total: steps.length })}
              </Text>
              <Box row gap={2}>
                {index > 0 ? (
                  <Button size="sm" variant="secondary" onPress={() => setIndex(index - 1)}>
                    {l.back}
                  </Button>
                ) : (
                  !last && (
                    <Button size="sm" variant="ghost" onPress={close}>
                      {l.skip}
                    </Button>
                  )
                )}
                <Button
                  size="sm"
                  onPress={() => {
                    if (!last) return setIndex(index + 1);
                    onComplete?.();
                    close();
                  }}
                >
                  {last ? l.done : l.next}
                </Button>
              </Box>
            </Box>
          </View>
        </Enter>
      </View>
    </Modal>
  );
}

/** The dark with a hole in it. The hole glides from one view to the next. */
function Light({ x, y, width, height, screen, color }: { x: number; y: number; width: number; height: number; screen: { width: number; height: number }; color: string }) {
  const [left, top, w, h] = [useMoving(x), useMoving(y), useMoving(width), useMoving(height)];
  const props = useAnimatedProps(() => {
    const [a, b, c, d] = [left.value, top.value, w.value, h.value];
    const r = Math.min(ROUND, c / 2, d / 2);
    return {
      d: `M0 0H${screen.width}V${screen.height}H0ZM${a + r} ${b}H${a + c - r}A${r} ${r} 0 0 1 ${a + c} ${b + r}V${b + d - r}A${r} ${r} 0 0 1 ${a + c - r} ${b + d}H${a + r}A${r} ${r} 0 0 1 ${a} ${b + d - r}V${b + r}A${r} ${r} 0 0 1 ${a + r} ${b}Z`,
    };
  });
  return (
    <Svg width={screen.width} height={screen.height} style={StyleSheet.absoluteFill}>
      <Shape animatedProps={props} fill={color} fillRule="evenodd" />
    </Svg>
  );
}
