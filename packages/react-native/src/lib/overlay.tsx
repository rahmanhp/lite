import { shadow } from "@liteds/tokens-react-native";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { useControlled } from "./controlled";
import { SPRING, useMoving } from "./motion";
import { radiusOf } from "./style";
import { useColors } from "./theme";

const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
export const useInsets = () => useContext(SafeAreaInsetsContext) ?? NONE;

export type OpenProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };
type OpenState = { open: boolean; setOpen: (open: boolean) => void; anchor: RefObject<ComponentRef<typeof View> | null> };
const OpenContext = createContext<OpenState | null>(null);

/** Shares whether an overlay is open between its trigger, its content and its close buttons. */
export function OpenRoot({ open, defaultOpen = false, onOpenChange, children }: OpenProps & { children: ReactNode }) {
  const [now, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const value = useMemo(() => ({ open: now, setOpen, anchor }), [now, setOpen]);
  return <OpenContext.Provider value={value}>{children}</OpenContext.Provider>;
}

export function useOpen(part: string) {
  const state = useContext(OpenContext);
  if (!state) throw new Error(`${part} must be used inside its root component.`);
  return state;
}

/** Keeps something on the screen until its closing animation is over. The value goes from 0 (closed) to 1. */
export function usePresence(open: boolean, speed: "normal" | "slow" = "slow") {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const progress = useMoving(open && mounted ? 1 : 0, speed, 0);
  useAnimatedReaction(
    () => progress.value === 0,
    (closed, before) => {
      if (closed && before === false) runOnJS(setMounted)(false);
    },
  );
  return { mounted, progress };
}

type LayerProps = {
  open: boolean;
  /** The back button, a tap outside, or Escape. Left out: people have to choose. */
  onClose?: () => void;
  /** `scrim` is dark, for dialogs. `clear` is for menus. */
  backdrop?: "scrim" | "clear";
  speed?: "normal" | "slow";
  children: (progress: ReturnType<typeof useMoving>) => ReactNode;
};

/** A layer over the whole app. */
export function Layer({ open, onClose, backdrop = "scrim", speed, children }: LayerProps) {
  const colors = useColors();
  const { mounted, progress } = usePresence(open, speed);
  const fade = useAnimatedStyle(() => ({ opacity: progress.value }));
  if (!mounted) return null;
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, backdrop === "scrim" && { backgroundColor: colors.materialScrim }, fade]}>
          {/* Screen readers use the close button or the back gesture. */}
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} aria-hidden />
        </Animated.View>
        {children(progress)}
      </GestureHandlerRootView>
    </Modal>
  );
}

type PanelProps = { open: boolean; onClose?: () => void; label?: string; children: ReactNode; style?: StyleProp<ViewStyle> };

/** A panel in the middle, for dialogs. Moves up for the keyboard and scrolls when it is too tall. */
export function CenterPanel({ open, onClose, label, children, maxWidth, alert, style }: PanelProps & { maxWidth: number; alert?: boolean }) {
  const colors = useColors();
  const insets = useInsets();
  return (
    <Layer open={open} onClose={onClose} speed="normal">
      {(progress) => (
        <KeyboardAvoidingView
          pointerEvents="box-none"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={[StyleSheet.absoluteFill, styles.center, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}
        >
          <Pop progress={progress} style={[styles.panel, { maxWidth, backgroundColor: colors.bg, borderColor: colors.line, borderRadius: radiusOf("sheet") }]}>
            <ScrollView
              role={alert ? "alertdialog" : "dialog"}
              aria-modal
              aria-label={label}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.panelContent, style]}
            >
              {children}
            </ScrollView>
          </Pop>
        </KeyboardAvoidingView>
      )}
    </Layer>
  );
}

/** Grows a little while it fades in. */
export function Pop({ progress, style, children }: { progress: ReturnType<typeof useMoving>; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const pop = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ scale: 0.96 + 0.04 * progress.value }] }));
  return <Animated.View style={[style, pop]}>{children}</Animated.View>;
}

export type SheetSide = "top" | "right" | "bottom" | "left";

/** A panel from an edge of the screen. It follows the finger, and closes when it is let go past a third or thrown away. */
export function EdgePanel({ open, onClose, label, children, side = "bottom", handle = side === "bottom", scroll = true, style }: PanelProps & { side?: SheetSide; handle?: boolean; scroll?: boolean }) {
  const colors = useColors();
  const insets = useInsets();
  const window = useWindowDimensions();
  const upright = side === "top" || side === "bottom";
  const sign = side === "bottom" || side === "right" ? 1 : -1;
  const length = useSharedValue(upright ? window.height : window.width);
  const drag = useSharedValue(0);
  useEffect(() => {
    if (open) drag.value = 0;
  }, [open, drag]);
  const close = useCallback(() => onClose?.(), [onClose]);
  const pan = Gesture.Pan()
    .enabled(Boolean(onClose))
    .activeOffsetX(upright ? [-9999, 9999] : [-12, 12])
    .activeOffsetY(upright ? [-12, 12] : [-9999, 9999])
    .onUpdate((event) => {
      drag.value = Math.max(0, (upright ? event.translationY : event.translationX) * sign);
    })
    .onEnd((event, success) => {
      const speed = (upright ? event.velocityY : event.velocityX) * sign;
      if (success && (drag.value > length.value / 3 || speed > 800)) runOnJS(close)();
      else drag.value = withSpring(0, SPRING.snappy);
    });
  const corner = radiusOf("sheet");
  const box: ViewStyle = {
    bottom: { left: 0, right: 0, bottom: 0, maxHeight: window.height - insets.top - 24, paddingBottom: insets.bottom, borderTopLeftRadius: corner, borderTopRightRadius: corner },
    top: { left: 0, right: 0, top: 0, maxHeight: window.height - insets.bottom - 24, paddingTop: insets.top, borderBottomLeftRadius: corner, borderBottomRightRadius: corner },
    left: { top: 0, bottom: 0, left: 0, width: Math.min(320, window.width - 56), paddingTop: insets.top, paddingBottom: insets.bottom },
    right: { top: 0, bottom: 0, right: 0, width: Math.min(400, window.width - 32), paddingTop: insets.top, paddingBottom: insets.bottom },
  }[side] as ViewStyle;
  return (
    <Layer open={open} onClose={onClose}>
      {(progress) => (
        <KeyboardAvoidingView pointerEvents="box-none" behavior={Platform.OS === "ios" ? "padding" : undefined} style={StyleSheet.absoluteFill}>
          <Slide progress={progress} drag={drag} length={length} upright={upright} sign={sign} style={[styles.edge, { backgroundColor: colors.bg }, box]}>
            {handle && (
              <GestureDetector gesture={pan}>
                <View style={styles.handleArea} aria-hidden>
                  <View style={[styles.handle, { backgroundColor: colors.lineStrong }]} />
                </View>
              </GestureDetector>
            )}
            {scroll ? (
              <ScrollView role="dialog" aria-modal aria-label={label} style={styles.shrink} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.edgeContent, handle && { paddingTop: 8 }, style]}>
                {children}
              </ScrollView>
            ) : (
              <View role="dialog" aria-modal aria-label={label} style={[styles.shrink, style]}>
                {children}
              </View>
            )}
          </Slide>
        </KeyboardAvoidingView>
      )}
    </Layer>
  );
}

type SlideProps = { progress: ReturnType<typeof useMoving>; drag: ReturnType<typeof useMoving>; length: ReturnType<typeof useMoving>; upright: boolean; sign: number; style: StyleProp<ViewStyle>; children: ReactNode };
function Slide({ progress, drag, length, upright, sign, style, children }: SlideProps) {
  const move = useAnimatedStyle(() => {
    const away = ((1 - progress.value) * length.value + drag.value) * sign;
    return { transform: upright ? [{ translateY: away }] : [{ translateX: away }] };
  });
  return (
    <Animated.View
      onLayout={({ nativeEvent: { layout } }) => {
        length.value = upright ? layout.height : layout.width;
      }}
      style={[style, move]}
    >
      {children}
    </Animated.View>
  );
}

type Rect = { x: number; y: number; width: number; height: number };
export type AnchoredProps = {
  open: boolean;
  onClose: () => void;
  anchor: RefObject<ComponentRef<typeof View> | null>;
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** At least as wide as the anchor. */
  matchWidth?: boolean;
  width?: number;
  role?: "menu" | "dialog" | "listbox";
  label?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A panel next to what opened it: below it, or above when there is more room there. Never past the edge of the screen. */
export function Anchored({ open, onClose, anchor, align = "start", sideOffset = 4, matchWidth, width, role = "dialog", label, style, children }: AnchoredProps) {
  const colors = useColors();
  const insets = useInsets();
  const window = useWindowDimensions();
  const [at, setAt] = useState<Rect>();
  const [size, setSize] = useState<{ width: number; height: number }>();
  useEffect(() => {
    if (open) anchor.current?.measureInWindow((x, y, w, h) => setAt({ x, y, width: w, height: h }));
    else setSize(undefined);
  }, [open, anchor, window.width, window.height]);

  const edge = 8;
  const top = insets.top + edge;
  const bottom = window.height - insets.bottom - edge;
  let place: ViewStyle = { opacity: 0 };
  if (at && size) {
    const below = bottom - (at.y + at.height + sideOffset);
    const above = at.y - sideOffset - top;
    const up = size.height > below && above > below;
    const left = align === "start" ? at.x : align === "end" ? at.x + at.width - size.width : at.x + (at.width - size.width) / 2;
    place = {
      left: Math.max(edge, Math.min(left, window.width - edge - size.width)),
      ...(up ? { bottom: window.height - at.y + sideOffset } : { top: at.y + at.height + sideOffset }),
      maxHeight: Math.max(120, up ? above : below),
    };
  }
  return (
    <Layer open={open && at !== undefined} onClose={onClose} backdrop="clear" speed="normal">
      {(progress) => (
        <Pop
          progress={progress}
          style={[styles.anchored, { backgroundColor: colors.bg, borderColor: colors.line, minWidth: matchWidth ? at?.width : 180, width, maxWidth: window.width - 2 * edge }, place]}
        >
          <ScrollView
            role={role as "menu"}
            aria-label={label}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={(w, h) => setSize({ width: Math.max(w, 1), height: h + 2 })}
            contentContainerStyle={style}
          >
            {children}
          </ScrollView>
        </Pop>
      )}
    </Layer>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  panel: { width: "100%", flexShrink: 1, borderWidth: 1, overflow: "hidden", boxShadow: shadow.lg },
  panelContent: { padding: 24, gap: 16 },
  edge: { position: "absolute", overflow: "hidden" },
  edgeContent: { padding: 20, gap: 16 },
  handleArea: { height: 24, alignItems: "center", justifyContent: "center" },
  handle: { width: 36, height: 5, borderRadius: 3 },
  shrink: { flexShrink: 1 },
  anchored: { position: "absolute", borderWidth: 1, borderRadius: radiusOf("lg"), boxShadow: shadow.md, overflow: "hidden" },
});

