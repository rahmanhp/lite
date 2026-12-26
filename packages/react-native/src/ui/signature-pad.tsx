import { ArrowCounterClockwiseStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { Platform, StyleSheet, TextInput } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { G, Path } from "react-native-svg";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Text } from "./text";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  mode: "How to sign",
  draw: "Draw",
  type: "Type",
  hint: "Sign here",
  name: "Your full name",
  pad: "Signature",
  signed: "Signature, signed",
  undo: "Undo",
  clear: "Clear",
};

export type SignaturePadProps = Omit<BoxProps, "children"> & {
  /** Called with the signature as an SVG, or `null` once it is empty. */
  onValueChange?: (svg: string | null) => void;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** The pad draws in these units and scales to any width, so a signature stays whole when the window changes. */
const WIDTH = 600;
const HEIGHT = 200;
type Point = [number, number];

/** A smooth line through the points: each one bends the curve to the middle of the next. */
function toPath(points: Point[]) {
  const [first, ...rest] = points;
  // A dot, as on an i, is a line with no length and round ends.
  if (rest.length === 0) return `M${first[0]} ${first[1]}h.1`;
  let path = `M${first[0]} ${first[1]}`;
  points.slice(1, -1).forEach(([x, y], i) => {
    const [nextX, nextY] = points[i + 2];
    path += `Q${x} ${y} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
  });
  const [x, y] = points[points.length - 1];
  return `${path}L${x} ${y}`;
}
const LETTERS = "'Snell Roundhand', 'Segoe Script', 'Brush Script MT', cursive";
const svg = (inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">${inside}</svg>`;
const safe = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const sizeOf = (name: string) => Math.min(72, 1000 / Math.max(name.length, 1));
const SCRIPT = Platform.select({ ios: "Snell Roundhand", android: "cursive", default: LETTERS });

/** A place to sign with a finger or a pen. People who can't draw switch to Type and write their name. The result is an SVG, sharp at any size. */
export function SignaturePad({ onValueChange, disabled = false, labels, ...props }: SignaturePadProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [name, setName] = useState("");
  const [width, setWidth] = useState(0);
  // Points arrive faster than the pad draws, so the handlers read and write the lines here.
  const lines = useRef<Point[][]>([]);
  const empty = mode === "draw" ? strokes.length === 0 : name.trim() === "";
  const scale = width / WIDTH || 1;

  const sendDrawing = (next: Point[][]) => {
    const paths = next.map((points) => `<path d="${toPath(points)}"/>`).join("");
    onValueChange?.(next.length === 0 ? null : svg(`<g fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`));
  };
  const sendName = (text: string) =>
    onValueChange?.(
      text.trim() === ""
        ? null
        : svg(`<text x="300" y="115" text-anchor="middle" dominant-baseline="middle" font-size="${sizeOf(text)}" font-family="${LETTERS}">${safe(text.trim())}</text>`),
    );
  const show = (next: Point[][]) => {
    lines.current = next;
    setStrokes(next);
  };
  const replace = (next: Point[][]) => {
    show(next);
    sendDrawing(next);
  };
  const pointOf = ({ x, y }: { x: number; y: number }): Point => [Math.round((x / scale) * 10) / 10, Math.round((y / scale) * 10) / 10];
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .maxPointers(1)
    .enabled(!disabled)
    .onBegin((event) => show([...lines.current, [pointOf(event)]]))
    .onUpdate((event) => {
      const point = pointOf(event);
      const line = lines.current[lines.current.length - 1];
      const last = line?.[line.length - 1];
      // Points closer than this only make the line shake.
      if (!line || !last || Math.hypot(point[0] - last[0], point[1] - last[1]) < 3) return;
      show([...lines.current.slice(0, -1), [...line, point]]);
    })
    .onFinalize(() => sendDrawing(lines.current));

  return (
    <Box gap={2} pointerEvents={disabled ? "none" : undefined} style={disabled && { opacity: 0.5 }} {...props}>
      <Box row align="center" justify="between" gap={1}>
        <ToggleGroup
          size="sm"
          aria-label={l.mode}
          value={mode}
          onValueChange={(next) => {
            if (!next) return;
            setMode(next as typeof mode);
            if (next === "draw") sendDrawing(strokes);
            else sendName(name);
          }}
        >
          <ToggleGroupItem value="draw">{l.draw}</ToggleGroupItem>
          <ToggleGroupItem value="type">{l.type}</ToggleGroupItem>
        </ToggleGroup>
        <Box row>
          {mode === "draw" && (
            <Button size="sm" variant="ghost" px={2.5} disabled={empty} onPress={() => replace(strokes.slice(0, -1))}>
              <ArrowCounterClockwiseStrokeIcon />
              {l.undo}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            px={2.5}
            disabled={empty}
            onPress={() => {
              if (mode === "draw") return replace([]);
              setName("");
              sendName("");
            }}
          >
            {l.clear}
          </Button>
        </Box>
      </Box>
      <Box radius="card" border="lineStrong" bg="bg" style={{ aspectRatio: WIDTH / HEIGHT, overflow: "hidden" }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <Box h={1} bg="lineStrong" style={{ position: "absolute", left: 24, right: 24, bottom: "22%" }} />
        {mode === "draw" ? (
          <>
            {empty && (
              <Text variant="small" color="fgMuted" aria-hidden style={{ position: "absolute", left: 24, bottom: "28%" }}>
                {l.hint}
              </Text>
            )}
            <GestureDetector gesture={pan}>
              <Box style={StyleSheet.absoluteFill} accessible role="img" aria-label={empty ? l.pad : l.signed}>
                <Svg width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} pointerEvents="none">
                  <G fill="none" stroke={colors.fg} strokeWidth={3 / Math.min(1, scale * 1.4)} strokeLinecap="round" strokeLinejoin="round">
                    {strokes.map((points, i) => (
                      <Path key={i} d={toPath(points)} />
                    ))}
                  </G>
                </Svg>
              </Box>
            </GestureDetector>
          </>
        ) : (
          <TextInput
            aria-label={l.name}
            placeholder={l.name}
            placeholderTextColor={colors.fgSubtle}
            selectionColor={colors.link}
            autoComplete="name"
            autoCorrect={false}
            maxLength={60}
            value={name}
            onChangeText={(text) => {
              setName(text);
              sendName(text);
            }}
            // The size follows the length of the name, in the units of the pad, so a long one still fits.
            style={{ position: "absolute", left: 24, right: 24, bottom: "22%", height: "60%", textAlign: "center", color: colors.fg, fontSize: name ? sizeOf(name) * scale : 17, fontFamily: name ? SCRIPT : undefined, outlineStyle: "none" as "solid" }}
          />
        )}
      </Box>
    </Box>
  );
}
