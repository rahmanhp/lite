import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { FieldSize } from "../input-utils";

export const LABELS = {
  panel: "Color",
  placeholder: "Choose a color",
  area: "Saturation and brightness",
  areaValue: "Saturation {saturation}%, brightness {brightness}%",
  hue: "Hue",
  hex: "Hex code",
  pick: "Pick a color from the screen",
  presets: "Presets",
};

/** Hue 0 to 360, saturation and value (brightness) 0 to 1. */
export type Hsv = { h: number; s: number; v: number };

export function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const top = Math.max(r, g, b);
  const range = top - Math.min(r, g, b);
  const h = range === 0 ? 0 : top === r ? ((g - b) / range) % 6 : top === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: (h * 60 + 360) % 360, s: top === 0 ? 0 : range / top, v: top };
}

export function toHex({ h, s, v }: Hsv) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return `#${[5, 3, 1].map((n) => channel(n).toString(16).padStart(2, "0")).join("")}`;
}

/** "abc", "#ABC" and "#AABBCC" all become "#aabbcc"; anything else is no color yet. */
export function readHex(text: string) {
  const hex = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${Array.from(hex, (c) => c + c).join("")}`;
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : null;
}

export type EyeDropperWindow = Window & { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } };

export const never = () => () => undefined;

export const canPick = () => "EyeDropper" in window;

export type ColorPanelProps = Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onchange"> & {
  /** Hex color, such as "#1955ff". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  /** Colors to choose with one press, such as the brand palette. */
  presets?: string[];
  labels?: Partial<typeof LABELS>;
};

export type ColorPickerProps = Omit<HTMLButtonAttributes, "value" | "defaultValue" | "onchange" | "children"> &
  Pick<ColorPanelProps, "value" | "defaultValue" | "onValueChange" | "presets" | "labels"> & { size?: FieldSize };
