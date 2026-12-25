"use client";

import { CheckStrokeIcon, ChevronDownStrokeIcon, EyedropperStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive, Slider as SliderPrimitive } from "radix-ui";
import { useState, useSyncExternalStore, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { fieldSizes, fill, useControlled, type FieldSize } from "./input-utils";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { floatingPanel } from "./overlay-styles";

const LABELS = {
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

type EyeDropperWindow = Window & { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } };
const never = () => () => undefined;
const canPick = () => "EyeDropper" in window;

export type ColorPanelProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** Hex color, such as "#1955ff". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  /** Colors to choose with one press, such as the brand palette. */
  presets?: string[];
  labels?: Partial<typeof LABELS>;
};

/** The panel of Color Picker, to use on its own in a sidebar or a theme editor. */
export function ColorPanel({ value: valueProp, defaultValue = "#1955ff", onValueChange, presets = [], labels, className, ...props }: ColorPanelProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const hex = readHex(value) ?? "#000000";
  // Gray has no hue and black has no saturation: remember the last ones so the thumbs don't jump.
  const [hsv, setHsv] = useState(() => toHsv(hex));
  const [draft, setDraft] = useState<string | null>(null);
  if (toHex(hsv) !== hex) setHsv(toHsv(hex));
  const eyedropper = useSyncExternalStore(never, canPick, () => false);

  const change = (next: Hsv) => {
    setHsv(next);
    setDraft(null);
    setValue(toHex(next));
  };
  const setHex = (next: string) => {
    setHsv(toHsv(next));
    setValue(next);
  };
  const onDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture?.(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const share = (at: number, size: number) => Math.min(1, Math.max(0, size ? at / size : 0));
    change({ ...hsv, s: share(event.clientX - box.left, box.width), v: 1 - share(event.clientY - box.top, box.height) });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const by = event.shiftKey ? 0.1 : 0.01;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, by], ArrowDown: [0, -by] }[event.key];
    if (!move) return;
    event.preventDefault();
    const keep = (n: number) => Math.min(1, Math.max(0, Math.round(n * 100) / 100));
    change({ ...hsv, s: keep(hsv.s + move[0]), v: keep(hsv.v + move[1]) });
  };
  const pick = async () => {
    const Dropper = (window as EyeDropperWindow).EyeDropper;
    if (!Dropper) return;
    try {
      const picked = readHex((await new Dropper().open()).sRGBHex);
      if (picked) setHex(picked);
    } catch {
      // Escape closes the eyedropper: nothing changes.
    }
  };
  const saturation = Math.round(hsv.s * 100);
  const brightness = Math.round(hsv.v * 100);
  const thumb =
    "block size-4.5 rounded-full border-2 border-(--liteds-white) shadow-md outline-1 outline-fg/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  // The gradients are the colors people choose from, so they are not Lite tokens.
  return (
    <div data-slot="color-panel" className={cn("flex w-60 flex-col gap-3", className)} {...props}>
      <div
        onPointerDown={onDrag}
        onPointerMove={onDrag}
        style={{
          backgroundColor: `hsl(${hsv.h} 100% 50%)`,
          backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
        }}
        className="relative h-36 cursor-crosshair touch-none rounded-md"
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label={l.area}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={saturation}
          aria-valuetext={fill(l.areaValue, { saturation, brightness })}
          onKeyDown={onKeyDown}
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }}
          className={cn(thumb, "absolute -translate-1/2")}
        />
      </div>
      <SliderPrimitive.Root
        value={[Math.round(hsv.h)]}
        max={359}
        onValueChange={([h]) => change({ ...hsv, h })}
        className="relative flex h-4.5 touch-none items-center select-none"
      >
        <SliderPrimitive.Track
          style={{ backgroundImage: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
          className="h-3 w-full cursor-pointer rounded-full"
        />
        <SliderPrimitive.Thumb aria-label={l.hue} style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }} className={cn(thumb, "cursor-grab active:cursor-grabbing")} />
      </SliderPrimitive.Root>
      <div className="flex gap-2">
        <Input
          size="sm"
          aria-label={l.hex}
          spellCheck={false}
          autoComplete="off"
          leadingIcon={<span style={{ backgroundColor: hex }} className="size-4 rounded-sm border border-line" />}
          value={draft ?? hex.toUpperCase()}
          onChange={(event) => {
            setDraft(event.target.value);
            const next = readHex(event.target.value);
            // Three letters can be the start of six: wait for the blur before reading them as a short code.
            if (next && event.target.value.replace("#", "").trim().length === 6) setHex(next);
          }}
          onBlur={() => {
            const next = draft === null ? null : readHex(draft);
            if (next) setHex(next);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            const next = draft === null ? null : readHex(draft);
            if (event.key !== "Enter" || !next) return;
            event.preventDefault();
            setHex(next);
            setDraft(null);
          }}
          className="font-mono"
        />
        {eyedropper && (
          <IconButton size="sm" variant="secondary" aria-label={l.pick} onClick={pick}>
            <EyedropperStrokeIcon />
          </IconButton>
        )}
      </div>
      {presets.length > 0 && (
        <div role="group" aria-label={l.presets} className="flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const on = readHex(preset) === hex;
            return (
              <button
                key={preset}
                type="button"
                aria-label={preset}
                aria-pressed={on}
                onClick={() => setHex(readHex(preset) ?? hex)}
                style={{ backgroundColor: preset }}
                className="flex size-6 cursor-pointer items-center justify-center rounded-sm border border-fg/15 transition-transform hover:scale-110"
              >
                {on && (
                  <CheckStrokeIcon
                    aria-hidden="true"
                    className={cn("size-3.5 animate-spring-in", toHsv(hex).v > 0.7 && toHsv(hex).s < 0.5 ? "text-(--liteds-neutral-950)" : "text-(--liteds-white)")}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export type ColorPickerProps = Omit<ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children"> &
  Pick<ColorPanelProps, "value" | "defaultValue" | "onValueChange" | "presets" | "labels"> & { size?: FieldSize };

/** A color, shown as a swatch with its hex code. It opens a panel with an area, a hue slider, a hex field and presets. */
export function ColorPicker({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  presets,
  labels,
  size = "md",
  name,
  className,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger
        data-slot="color-picker"
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-2.5 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link",
          fieldSizes[size],
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          style={value ? { backgroundColor: value } : undefined}
          className={cn("size-5 shrink-0 rounded-sm border border-fg/15", !value && "bg-muted")}
        />
        {ariaLabel && <span className="sr-only">{ariaLabel}, </span>}
        <span className={cn("min-w-0 flex-1 truncate", value ? "font-mono" : "text-fg-muted")}>{value ? value.toUpperCase() : l.placeholder}</span>
        <ChevronDownStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </PopoverPrimitive.Trigger>
      {name && <input type="hidden" name={name} value={value} />}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content aria-label={l.panel} align="start" sideOffset={4} collisionPadding={16} className={cn(floatingPanel, "p-3")}>
          <ColorPanel value={value || "#1955ff"} onValueChange={setValue} presets={presets} labels={labels} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
