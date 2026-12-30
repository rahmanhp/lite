import { CancelStrokeIcon, CheckCircleStrokeIcon, WarningStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { createContext, Fragment, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { SPRING, TIMING } from "@/lib/motion";
import { useControlled } from "@/lib/controlled";
import { useInsets, usePresence, type OpenProps } from "@/lib/overlay";
import { Box, type BoxProps } from "./box";
import { Button, type ButtonProps } from "./button";
import { Icon } from "./icon";
import { IconButton, type IconButtonProps } from "./icon-button";
import { Text, type TextProps } from "./text";

type Toasts = { show: (id: string, node: ReactNode) => void; hide: (id: string) => void; duration: number };
const ToastsContext = createContext<Toasts | null>(null);
const ListContext = createContext<Map<string, ReactNode>>(new Map());
const CloseContext = createContext<() => void>(() => {});

/** Goes around the app, with one ToastViewport in it. Toasts can stand anywhere inside. */
export function ToastProvider({ duration = 5000, children }: { /** How long a toast stays, in milliseconds. */ duration?: number; children: ReactNode }) {
  const [list, setList] = useState<Map<string, ReactNode>>(new Map());
  const toasts = useMemo<Toasts>(
    () => ({
      duration,
      show: (id, node) => setList((now) => new Map(now).set(id, node)),
      hide: (id) =>
        setList((now) => {
          const next = new Map(now);
          next.delete(id);
          return next;
        }),
    }),
    [duration],
  );
  return (
    <ToastsContext.Provider value={toasts}>
      <ListContext.Provider value={list}>{children}</ListContext.Provider>
    </ToastsContext.Provider>
  );
}

/** Where toasts appear: at the bottom, above the home indicator. Put it last in the app. */
export function ToastViewport({ style, ...props }: BoxProps) {
  const list = useContext(ListContext);
  const insets = useInsets();
  return (
    <Box pointerEvents="box-none" gap={2} px={4} style={[{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + 16, alignItems: "center" }, style]} {...props}>
      {[...list].map(([id, node]) => (
        <Fragment key={id}>{node}</Fragment>
      ))}
    </Box>
  );
}

const ICONS = { default: null, success: CheckCircleStrokeIcon, danger: WarningStrokeIcon } as const;
export type ToastProps = OpenProps & {
  tone?: keyof typeof ICONS;
  /** How long it stays, in milliseconds. `Infinity` waits for people to close it. */
  duration?: number;
  children: ReactNode;
};

/** A short message about something that just happened. People can swipe it away. */
export function Toast({ open, defaultOpen = true, onOpenChange, ...props }: ToastProps) {
  const toasts = useContext(ToastsContext);
  if (!toasts) throw new Error("Toast must be used inside <ToastProvider>.");
  const id = useId();
  const [now, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const { show, hide, duration } = toasts;
  const close = useRef(setOpen);
  useEffect(() => {
    close.current = setOpen;
    show(id, <ToastCard duration={duration} {...props} open={now} onClose={() => close.current(false)} />);
  });
  useEffect(() => () => hide(id), [id, hide]);
  return null;
}

function ToastCard({ tone = "default", duration, open, onClose, children }: ToastProps & { open: boolean; duration: number; onClose: () => void }) {
  const { mounted, progress } = usePresence(open);
  const x = useSharedValue(0);
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    x.value = 0;
    if (duration === Infinity) return;
    const timer = setTimeout(() => latest.current(), duration);
    return () => clearTimeout(timer);
  }, [open, duration, x]);
  const move = useAnimatedStyle(() => ({ opacity: progress.value * (1 - Math.min(1, Math.abs(x.value) / 320)), transform: [{ translateX: x.value }, { translateY: (1 - progress.value) * 24 }] }));
  const swipe = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      x.value = event.translationX;
    })
    .onEnd((event, success) => {
      if (success && (Math.abs(x.value) > 100 || Math.abs(event.velocityX) > 800)) {
        x.value = withTiming(Math.sign(x.value) * 400, TIMING.normal);
        runOnJS(onClose)();
      } else x.value = withSpring(0, SPRING.snappy);
    });
  if (!mounted) return null;
  const glyph = ICONS[tone];
  return (
    <CloseContext.Provider value={onClose}>
      <GestureDetector gesture={swipe}>
        <Animated.View style={[{ width: "100%", maxWidth: 420 }, move]}>
          <Box row align="center" gap={3} px={4} py={3} radius="card" border bg="bg" role={tone === "danger" ? "alert" : "status"} aria-live={tone === "danger" ? "assertive" : "polite"} style={{ boxShadow: shadow.lg }}>
            {glyph && <Icon as={glyph} color={tone === "success" ? "success" : "danger"} />}
            {children}
          </Box>
        </Animated.View>
      </GestureDetector>
    </CloseContext.Provider>
  );
}

/** The title and the description. */
export const ToastBody = (props: BoxProps) => <Box flex gap={0.5} {...props} />;
export const ToastTitle = (props: TextProps) => <Text variant="small" weight="semibold" {...props} />;
export const ToastDescription = (props: TextProps) => <Text variant="small" color="fgMuted" {...props} />;

/** One action, such as Undo. Closes the toast. */
export function ToastAction({ onPress, ...props }: ButtonProps) {
  const close = useContext(CloseContext);
  return (
    <Button
      variant="secondary"
      size="sm"
      onPress={(event) => {
        onPress?.(event);
        close();
      }}
      {...props}
    />
  );
}

/** The close button; needs an `aria-label`. */
export function ToastClose(props: IconButtonProps) {
  return (
    <IconButton size="sm" color="fgMuted" onPress={useContext(CloseContext)} {...props}>
      <CancelStrokeIcon />
    </IconButton>
  );
}
