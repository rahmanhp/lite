import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-react-native";
import { primitives, shadow } from "@liteds/tokens-react-native";
import { useId, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useControlled } from "@/lib/controlled";
import { FieldButton, type FieldButtonProps } from "@/lib/field-button";
import { fill } from "@/lib/fill";
import { Anchored } from "@/lib/overlay";
import type { ViewRef } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Input } from "./input";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  panel: "Color",
  placeholder: "Choose a color",
  area: "Saturation and brightness",
  areaValue: "Saturation {saturation}%, brightness {brightness}%",
  hue: "Hue",
  hex: "Hex code",
  presets: "Presets",
  /** Actions of screen readers on the area. */
  moreSaturation: "More saturation",
  lessSaturation: "Less saturation",
};
const THUMB = 24;

/** Hue 0 to 360, saturation and value (brightness) 0 to 1. */
type Hsv = { h: number; s: number; v: number };

function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const top = Math.max(r, g, b);
  const range = top - Math.min(r, g, b);
  const h = range === 0 ? 0 : top === r ? ((g - b) / range) % 6 : top === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: (h * 60 + 360) % 360, s: top === 0 ? 0 : range / top, v: top };
}

function toHex({ h, s, v }: Hsv) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return `#${[5, 3, 1].map((n) => channel(n).toString(16).padStart(2, "0")).join("")}`;
}

/** "abc", "#ABC" and "#AABBCC" all become "#aabbcc"; anything else is no color yet. */
function readHex(text: string) {
  const hex = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${Array.from(hex, (c) => c + c).join("")}`;
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : null;
}

const limit = (n: number) => Math.min(1, Math.max(0, n));

/** Where a finger is on a box, from 0 to 1 both ways. */
function useDrag(size: { width: number; height: number }, onMove: (x: number, y: number) => void) {
  const move = ({ x, y }: { x: number; y: number }) => onMove(limit(x / (size.width || 1)), limit(y / (size.height || 1)));
  return Gesture.Pan().runOnJS(true).minDistance(0).onBegin(move).onUpdate(move);
}

function Thumb({ color, x, y }: { color: string; x: number; y: number }) {
  return <Box size={THUMB} radius="full" pointerEvents="none" style={{ position: "absolute", left: x - THUMB / 2, top: y - THUMB / 2, backgroundColor: color, borderWidth: 3, borderColor: "#fff", boxShadow: shadow.md }} />;
}

export type ColorPanelProps = BoxProps & {
  /** Hex color, such as "#1955ff". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  /** Colors to choose with one tap, such as the brand palette. */
  presets?: string[];
  labels?: Partial<typeof LABELS>;
};

/** The panel of ColorPicker, to use on its own in a sheet or a theme editor. */
export function ColorPanel({ value: valueProp, defaultValue = "#1955ff", onValueChange, presets = [], labels, ...props }: ColorPanelProps) {
  const l = { ...LABELS, ...labels };
  const id = useId().replace(/\W/g, "");
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const hex = readHex(value) ?? "#000000";
  // Gray has no hue and black has no saturation: remember the last ones so the thumbs don't jump.
  const [hsv, setHsv] = useState(() => toHsv(hex));
  const [draft, setDraft] = useState<string | null>(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [bar, setBar] = useState({ width: 0, height: 0 });
  if (toHex(hsv) !== hex) setHsv(toHsv(hex));
  const change = (next: Hsv) => {
    setHsv(next);
    setDraft(null);
    setValue(toHex(next));
  };
  const setHex = (next: string) => {
    setHsv(toHsv(next));
    setValue(next);
  };
  const finish = () => {
    const next = draft === null ? null : readHex(draft);
    if (next) setHex(next);
    setDraft(null);
  };
  const pure = toHex({ h: hsv.h, s: 1, v: 1 });
  const onArea = useDrag(area, (x, y) => change({ ...hsv, s: x, v: 1 - y }));
  const onHue = useDrag(bar, (x) => change({ ...hsv, h: x * 359 }));
  const saturation = Math.round(hsv.s * 100);
  const brightness = Math.round(hsv.v * 100);
  // The gradients are the colors people choose from, so they are not Lite tokens.
  return (
    <Box gap={3} {...props}>
      <GestureDetector gesture={onArea}>
        <Box
          h={160}
          accessible
          role="slider"
          aria-label={l.area}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={brightness}
          aria-valuetext={fill(l.areaValue, { saturation, brightness })}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }, { name: "more", label: l.moreSaturation }, { name: "less", label: l.lessSaturation }]}
          onAccessibilityAction={({ nativeEvent: { actionName } }) => {
            const by = actionName === "increment" || actionName === "more" ? 0.05 : -0.05;
            change(actionName === "more" || actionName === "less" ? { ...hsv, s: limit(hsv.s + by) } : { ...hsv, v: limit(hsv.v + by) });
          }}
          onLayout={(event) => setArea(event.nativeEvent.layout)}
        >
          <Box radius="md" pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: pure }]}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor="#fff" />
                  <Stop offset="1" stopColor="#fff" stopOpacity="0" />
                </LinearGradient>
                <LinearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#000" stopOpacity="0" />
                  <Stop offset="1" stopColor="#000" />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${id}w)`} />
              <Rect width="100%" height="100%" fill={`url(#${id}b)`} />
            </Svg>
          </Box>
          <Thumb color={hex} x={hsv.s * area.width} y={(1 - hsv.v) * area.height} />
        </Box>
      </GestureDetector>
      <GestureDetector gesture={onHue}>
        <Box
          h={32}
          justify="center"
          accessible
          role="slider"
          aria-label={l.hue}
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={Math.round(hsv.h)}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => change({ ...hsv, h: Math.min(359, Math.max(0, hsv.h + (event.nativeEvent.actionName === "increment" ? 10 : -10))) })}
          onLayout={(event) => setBar(event.nativeEvent.layout)}
        >
          <Box h={14} radius="full" pointerEvents="none" style={{ overflow: "hidden" }}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
                  {["#f00", "#ff0", "#0f0", "#0ff", "#00f", "#f0f", "#f00"].map((color, i) => (
                    <Stop key={i} offset={i / 6} stopColor={color} />
                  ))}
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${id}h)`} />
            </Svg>
          </Box>
          <Thumb color={pure} x={(hsv.h / 359) * bar.width} y={bar.height / 2} />
        </Box>
      </GestureDetector>
      <Input
        aria-label={l.hex}
        autoCapitalize="characters"
        autoCorrect={false}
        spellCheck={false}
        leadingIcon={<Box size={20} radius="sm" border="line" style={{ backgroundColor: hex }} />}
        value={draft ?? hex.toUpperCase()}
        onValueChange={(text) => {
          setDraft(text);
          const next = readHex(text);
          // Three letters can be the start of six: wait for the end before reading them as a short code.
          if (next && text.replace("#", "").trim().length === 6) setHex(next);
        }}
        onBlur={finish}
        onSubmitEditing={finish}
      />
      {presets.length > 0 && (
        <Box row wrap gap={2} role="group" aria-label={l.presets}>
          {presets.map((preset) => {
            const on = readHex(preset) === hex;
            const { s, v } = toHsv(readHex(preset) ?? "#000000");
            return (
              <Pressable key={preset} align="center" justify="center" size={36} hitSlop={4} radius="md" border="line" aria-label={preset} aria-selected={on} onPress={() => setHex(readHex(preset) ?? hex)} style={{ backgroundColor: preset }}>
                {on && <Icon as={CheckStrokeIcon} size={18} color={v > 0.7 && s < 0.5 ? primitives.neutral950 : "#ffffff"} />}
              </Pressable>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export type ColorPickerProps = Omit<FieldButtonProps, "children" | "onPress" | "open"> & Pick<ColorPanelProps, "value" | "defaultValue" | "onValueChange" | "presets" | "labels">;

/** A color, shown as a swatch with its hex code. It opens a panel with an area, a hue slider, a hex field and presets. */
export function ColorPicker({ value: valueProp, defaultValue = "", onValueChange, presets, labels, ...props }: ColorPickerProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const anchor = useRef<ViewRef>(null);
  return (
    <>
      <FieldButton ref={anchor} open={open} valueText={value || undefined} onPress={() => setOpen(true)} {...props}>
        <Box size={22} radius="sm" border="line" bg={value || "muted"} />
        <Box flex>
          <Text truncate mono={value !== ""} color={value ? "fg" : "fgSubtle"}>
            {value ? value.toUpperCase() : l.placeholder}
          </Text>
        </Box>
        <Icon as={ChevronDownStrokeIcon} size={18} color="fgMuted" />
      </FieldButton>
      <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} width={300} label={l.panel} style={{ padding: 16 }}>
        <ColorPanel value={value || "#1955ff"} onValueChange={setValue} presets={presets} labels={labels} />
      </Anchored>
    </>
  );
}
