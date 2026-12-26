import { CancelStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { createContext, useContext, useState, type ReactNode } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { Named, useTitle } from "@/lib/named";
import { Layer, OpenRoot, useInsets, useOpen } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Pressable, type PressableProps } from "./pressable";
import { Text, type TextProps } from "./text";

type Rect = { x: number; y: number; width: number; height: number };
const PlaceContext = createContext<{ rect?: Rect; setRect: (rect: Rect) => void } | null>(null);
const ProgressContext = createContext<SharedValue<number> | null>(null);

export type MorphingDialogProps = { open?: boolean; onOpenChange?: (open: boolean) => void; children: ReactNode };

/** A card that grows into a dialog and shrinks back into its place. Put a MorphingDialogTrigger and a MorphingDialogContent in it. */
export function MorphingDialog({ children, ...props }: MorphingDialogProps) {
  const [rect, setRect] = useState<Rect>();
  return (
    <PlaceContext.Provider value={{ rect, setRect }}>
      <OpenRoot {...props}>{children}</OpenRoot>
    </PlaceContext.Provider>
  );
}

/** The card on the screen. The whole card is a button. */
export function MorphingDialogTrigger({ style, ...props }: PressableProps) {
  const { open, setOpen, anchor } = useOpen("MorphingDialogTrigger");
  const place = useContext(PlaceContext);
  return (
    <Pressable
      ref={anchor}
      radius="card"
      border
      bg="bg"
      hitSlop={0}
      aria-expanded={open}
      {...props}
      onPress={(event) => {
        props.onPress?.(event);
        anchor.current?.measureInWindow((x, y, width, height) => {
          place?.setRect({ x, y, width, height });
          setOpen(true);
        });
      }}
      style={[{ overflow: "hidden" }, style, open && { opacity: 0 }]}
    />
  );
}

export type MorphingDialogContentProps = BoxProps & {
  /** Names the × button. */
  closeLabel?: string;
};

/** The dialog the card turns into. It needs a MorphingDialogTitle. */
export function MorphingDialogContent({ closeLabel = "Close", children, ...props }: MorphingDialogContentProps) {
  const { open, setOpen } = useOpen("MorphingDialogContent");
  const rect = useContext(PlaceContext)?.rect;
  return (
    <Layer open={open} onClose={() => setOpen(false)}>
      {(progress) => (
        <ProgressContext.Provider value={progress}>
          <Growing progress={progress} rect={rect}>
            <Box {...props}>{children}</Box>
            <IconButton size="sm" aria-label={closeLabel} color="#ffffff" pressedBg="#000000" onPress={() => setOpen(false)} radius="full" style={{ position: "absolute", top: 12, right: 12, backgroundColor: "#00000080" }}>
              <CancelStrokeIcon />
            </IconButton>
          </Growing>
        </ProgressContext.Provider>
      )}
    </Layer>
  );
}

/** Goes from the place and the size of the card to those of the dialog. */
function Growing({ progress, rect, children }: { progress: SharedValue<number>; rect?: Rect; children: ReactNode }) {
  const colors = useColors();
  const insets = useInsets();
  const window = useWindowDimensions();
  const [content, setContent] = useState(0);
  const width = Math.min(480, window.width - 32);
  const height = Math.min(content || (rect?.height ?? 0), window.height - insets.top - insets.bottom - 32);
  const left = (window.width - width) / 2;
  const top = insets.top + 16 + (window.height - insets.top - insets.bottom - 32 - height) / 2;
  const from = rect ?? { x: left, y: top, width, height };
  const grow = useAnimatedStyle(() => ({
    left: interpolate(progress.value, [0, 1], [from.x, left]),
    top: interpolate(progress.value, [0, 1], [from.y, top]),
    width: interpolate(progress.value, [0, 1], [from.width, width]),
    height: interpolate(progress.value, [0, 1], [from.height, height]),
  }));
  return (
    <Named>
      {(name) => (
        <Animated.View role="dialog" aria-modal aria-label={name} style={[{ position: "absolute", overflow: "hidden", borderRadius: 12, backgroundColor: colors.bg, boxShadow: shadow.lg }, grow]}>
          <ScrollView bounces={false}>
            <View onLayout={(event) => setContent(event.nativeEvent.layout.height)}>{children}</View>
          </ScrollView>
        </Animated.View>
      )}
    </Named>
  );
}

/** The title in the dialog. It names the dialog. */
export function MorphingDialogTitle({ children, ...props }: TextProps) {
  useTitle(children);
  return (
    <Text variant="h4" {...props}>
      {children}
    </Text>
  );
}

/** What only the dialog has: it fades in once the dialog is open. */
export function MorphingDialogBody({ children, ...props }: BoxProps) {
  const progress = useContext(ProgressContext);
  const fade = useAnimatedStyle(() => ({ opacity: progress ? interpolate(progress.value, [0.6, 1], [0, 1], "clamp") : 1 }));
  return (
    <Animated.View style={fade}>
      <Box {...props}>{children}</Box>
    </Animated.View>
  );
}
