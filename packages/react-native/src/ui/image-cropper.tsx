import { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, View as NativeView } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Path } from "react-native-svg";
import { Box, type BoxProps } from "./box";
import { Slider } from "./slider";

const LABELS = { picture: "Picture to crop. Drag to move it, pinch to zoom.", zoom: "Zoom", left: "Move left", right: "Move right", up: "Move up", down: "Move down" };

/** The part of the picture inside the frame, in pixels of the picture itself. */
export type CropArea = { x: number; y: number; width: number; height: number };
export type ImageCropperProps = Omit<BoxProps, "children"> & {
  /** The address of the picture: a file on the device or a web address. */
  src: string;
  /** Width divided by height: 1 for a square, 16 / 9 for a cover. */
  aspect?: number;
  /** A round frame, for profile pictures. The crop itself is still a square. */
  round?: boolean;
  maxZoom?: number;
  /** Called with the crop when the picture loads and after every change. Cut it with `expo-image-manipulator`: `crop({ originX: x, originY: y, width, height })`. */
  onCropChange?: (area: CropArea) => void;
  labels?: Partial<typeof LABELS>;
};
type View = { x: number; y: number; zoom: number };

/** The crop for a view: its middle (0 to 1 of the picture) and its zoom, kept inside the picture. */
function areaOf(size: { width: number; height: number }, aspect: number, view: View): CropArea {
  const width = Math.min(size.width, size.height * aspect) / view.zoom;
  const height = width / aspect;
  const keep = (middle: number, full: number, part: number) => Math.max(0, Math.min(full - part, middle * full - part / 2));
  return { x: keep(view.x, size.width, width), y: keep(view.y, size.height, height), width, height };
}

/** Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, and zoom with two fingers or the slider. */
export function ImageCropper({ src, aspect = 1, round = false, maxZoom = 4, onCropChange, labels, ...props }: ImageCropperProps) {
  const l = { ...LABELS, ...labels };
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [frame, setFrame] = useState(0);
  const [view, setView] = useState<View>({ x: 0.5, y: 0.5, zoom: 1 });
  const now = useRef(view);
  const start = useRef(view);
  const send = useRef(onCropChange);
  send.current = onCropChange;
  useEffect(() => {
    setSize(undefined);
    let current = true;
    Image.getSize(
      src,
      (width, height) => current && setSize({ width, height }),
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [src]);
  useEffect(() => {
    if (!size) return;
    now.current = { x: 0.5, y: 0.5, zoom: 1 };
    setView(now.current);
    send.current?.(areaOf(size, aspect, now.current));
  }, [size, aspect]);
  const change = (next: View) => {
    if (!size) return;
    const area = areaOf(size, aspect, { ...next, zoom: Math.min(maxZoom, Math.max(1, next.zoom)) });
    // The middle that is left after the picture was kept inside the frame.
    now.current = { zoom: Math.min(maxZoom, Math.max(1, next.zoom)), x: (area.x + area.width / 2) / size.width, y: (area.y + area.height / 2) / size.height };
    setView(now.current);
    onCropChange?.(area);
  };
  const area = size && areaOf(size, aspect, view);
  const scale = area ? frame / area.width : 1;
  const remember = () => {
    start.current = now.current;
  };
  const pan = Gesture.Pan()
    .runOnJS(true)
    .onStart(remember)
    .onUpdate((event) => size && change({ ...now.current, x: start.current.x - event.translationX / scale / size.width, y: start.current.y - event.translationY / scale / size.height }));
  const zoomFrom = useRef(1);
  const pinch = Gesture.Pinch()
    .runOnJS(true)
    .onStart(() => {
      zoomFrom.current = now.current.zoom;
    })
    .onUpdate((event) => change({ ...now.current, zoom: zoomFrom.current * event.scale }));
  const step = { left: [-0.05, 0], right: [0.05, 0], up: [0, -0.05], down: [0, 0.05] } as const;
  const height = frame / aspect;
  return (
    <Box gap={2} {...props}>
      <GestureDetector gesture={Gesture.Simultaneous(pan, pinch)}>
        <NativeView
          accessible
          role="img"
          aria-label={l.picture}
          accessibilityActions={(["left", "right", "up", "down"] as const).map((name) => ({ name, label: l[name] }))}
          onAccessibilityAction={(event) => {
            const [x, y] = step[event.nativeEvent.actionName as keyof typeof step];
            change({ ...now.current, x: now.current.x + x, y: now.current.y + y });
          }}
          onLayout={(event) => setFrame(event.nativeEvent.layout.width)}
          style={{ aspectRatio: aspect, overflow: "hidden", borderRadius: 12, backgroundColor: "#000" }}
        >
          {size && area && <Image source={{ uri: src }} alt="" style={{ position: "absolute", width: size.width * scale, height: size.height * scale, left: -area.x * scale, top: -area.y * scale }} />}
          <Svg width={frame} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
            {round && <Path d={`M0 0H${frame}V${height}H0ZM0 ${height / 2}a${frame / 2} ${height / 2} 0 1 0 ${frame} 0a${frame / 2} ${height / 2} 0 1 0 ${-frame} 0Z`} fill="#000" fillOpacity={0.55} fillRule="evenodd" />}
            {!round && <Path d={`M${frame / 3} 0V${height}M${(frame * 2) / 3} 0V${height}M0 ${height / 3}H${frame}M0 ${(height * 2) / 3}H${frame}`} stroke="#fff" strokeOpacity={0.45} strokeWidth={1} />}
          </Svg>
        </NativeView>
      </GestureDetector>
      <Slider thumbLabels={[l.zoom]} min={1} max={maxZoom} step={0.01} value={[view.zoom]} onValueChange={([zoom]) => change({ ...now.current, zoom: zoom! })} valueText={(zoom) => `${Math.round(zoom * 100)}%`} />
    </Box>
  );
}
