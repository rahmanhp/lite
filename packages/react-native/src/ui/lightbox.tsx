import { CancelStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { FlatList, Image, Modal, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useAnnounce } from "@/lib/announce";
import { fill } from "@/lib/fill";
import { SPRING, TIMING } from "@/lib/motion";
import { useInsets } from "@/lib/overlay";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { viewer: "Pictures", counter: "{index} of {total}", zoomIn: "Zoom in", zoomOut: "Zoom out", close: "Close", show: "Show picture {index}: {alt}" };

export type LightboxImage = {
  src: string;
  /** What the picture shows. */
  alt: string;
  caption?: string;
  /** A small version for the strip; `src` when left out. */
  thumbnail?: string;
};
export type LightboxProps = {
  images: readonly LightboxImage[];
  /** The picture that is open, or null when the viewer is closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  /** The strip of small pictures at the bottom. */
  thumbnails?: boolean;
  labels?: Partial<typeof LABELS>;
};
const MAX = 4;

type PictureProps = { image: LightboxImage; width: number; height: number; labels: typeof LABELS; zoomed: boolean; onZoom: (zoomed: boolean) => void; onClose: () => void };

/** One picture: pinch or double-tap to zoom, drag to look around, pull down to close. */
function Picture({ image, width, height, labels: l, zoomed, onZoom, onClose }: PictureProps) {
  const zoom = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const from = useSharedValue({ zoom: 1, x: 0, y: 0 });
  const remember = () => {
    "worklet";
    from.value = { zoom: zoom.value, x: x.value, y: y.value };
  };
  const settle = () => {
    "worklet";
    const next = Math.min(MAX, Math.max(1, zoom.value));
    const room = { x: (width * (next - 1)) / 2, y: (height * (next - 1)) / 2 };
    zoom.value = withSpring(next, SPRING.snappy);
    x.value = withSpring(Math.min(room.x, Math.max(-room.x, x.value)), SPRING.snappy);
    y.value = withSpring(Math.min(room.y, Math.max(-room.y, y.value)), SPRING.snappy);
    runOnJS(onZoom)(next > 1.01);
  };
  const toggle = () => {
    "worklet";
    const next = zoom.value > 1.01 ? 1 : 2.5;
    zoom.value = withTiming(next, TIMING.slow);
    x.value = withTiming(0, TIMING.slow);
    y.value = withTiming(0, TIMING.slow);
    runOnJS(onZoom)(next > 1);
  };
  const pinch = Gesture.Pinch()
    .onStart(remember)
    .onUpdate((event) => {
      zoom.value = Math.max(0.7, from.value.zoom * event.scale);
    })
    .onEnd(settle);
  const look = Gesture.Pan()
    .enabled(zoomed)
    .onStart(remember)
    .onUpdate((event) => {
      x.value = from.value.x + event.translationX;
      y.value = from.value.y + event.translationY;
    })
    .onEnd(settle);
  const pull = Gesture.Pan()
    .enabled(!zoomed)
    .activeOffsetY(16)
    .failOffsetX([-16, 16])
    .onUpdate((event) => {
      y.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      if (event.translationY > 120 || event.velocityY > 900) runOnJS(onClose)();
      else y.value = withSpring(0, SPRING.snappy);
    });
  const twice = Gesture.Tap().numberOfTaps(2).onEnd(toggle);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: zoom.value }] }));
  return (
    <GestureDetector gesture={Gesture.Race(Gesture.Simultaneous(pinch, look), pull, twice)}>
      <Animated.View accessible role="img" aria-label={image.alt} accessibilityActions={[{ name: "zoom", label: zoomed ? l.zoomOut : l.zoomIn }]} onAccessibilityAction={toggle} style={[{ width, height, justifyContent: "center" }, move]}>
        <Image source={{ uri: image.src }} alt="" resizeMode="contain" style={{ width, height }} />
      </Animated.View>
    </GestureDetector>
  );
}

/** Pictures over the whole screen. Swipe to the next one, pinch or double-tap to zoom, and pull down to go back. */
export function Lightbox({ index, onIndexChange, ...props }: LightboxProps) {
  const close = () => onIndexChange(null);
  return (
    <Modal visible={index !== null} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      {index !== null && <Viewer {...props} index={index} onIndexChange={onIndexChange} />}
    </Modal>
  );
}

function Viewer({ images, index, onIndexChange, thumbnails = true, labels }: LightboxProps & { index: number }) {
  const l = { ...LABELS, ...labels };
  const insets = useInsets();
  const { width, height } = useWindowDimensions();
  const [zoomed, setZoomed] = useState(false);
  const pages = useRef<FlatList<LightboxImage>>(null);
  const strip = useRef<ComponentRef<typeof ScrollView>>(null);
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current !== index) pages.current?.scrollToIndex({ index, animated: true });
    shown.current = index;
    strip.current?.scrollTo?.({ x: index * 60 - width / 2 + 28, animated: true });
  }, [index, width]);
  const counter = fill(l.counter, { index: index + 1, total: images.length });
  useAnnounce(`${counter}. ${images[index]?.alt ?? ""}`);
  const close = () => onIndexChange(null);
  const strips = thumbnails && images.length > 1;
  const bottom = insets.bottom + 12;
  // Always dark: the pictures decide the colors here, not the theme.
  return (
    <GestureHandlerRootView style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }]}>
      <View role="dialog" aria-modal aria-label={l.viewer} style={StyleSheet.absoluteFill}>
        <FlatList
          ref={pages}
          data={images as LightboxImage[]}
          keyExtractor={(image, i) => `${i}-${image.src}`}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={index}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={(event) => {
            const next = Math.round(event.nativeEvent.contentOffset.x / width);
            if (next === shown.current) return;
            shown.current = next;
            onIndexChange(next);
          }}
          renderItem={({ item, index: i }) => <Picture key={i === index ? "open" : "away"} image={item} width={width} height={height} labels={l} zoomed={zoomed && i === index} onZoom={setZoomed} onClose={close} />}
        />
        <View pointerEvents="box-none" style={{ position: "absolute", top: insets.top + 8, left: 16, right: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text variant="small" color="#ffffff" tabular>
            {images.length > 1 ? counter : ""}
          </Text>
          <IconButton aria-label={l.close} color="#ffffff" pressedBg="#ffffff33" onPress={close} style={{ backgroundColor: "#00000066" }}>
            <CancelStrokeIcon />
          </IconButton>
        </View>
        {!zoomed && (
          <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom, gap: 12 }}>
            {images[index]?.caption && (
              <Text variant="small" color="#ffffff" align="center" style={{ paddingHorizontal: 24 }}>
                {images[index]!.caption}
              </Text>
            )}
            {strips && (
              <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, flexGrow: 1, justifyContent: "center" }}>
                {images.map((image, i) => (
                  <Pressable key={i} size={52} hitSlop={0} radius="md" aria-label={fill(l.show, { index: i + 1, alt: image.alt })} aria-selected={i === index} onPress={() => onIndexChange(i)} style={{ overflow: "hidden", opacity: i === index ? 1 : 0.5, borderWidth: i === index ? 2 : 0, borderColor: "#fff" }}>
                    <Image source={{ uri: image.thumbnail ?? image.src }} alt="" style={{ width: "100%", height: "100%" }} />
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>
        )}
      </View>
    </GestureHandlerRootView>
  );
}
