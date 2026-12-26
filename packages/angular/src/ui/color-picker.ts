import { Component, computed, inject, input, linkedSignal, model, signal } from "@angular/core";
import { checkStrokeIcon, chevronDownStrokeIcon, eyedropperStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { external } from "@/lib/reactive";
import { IconButton } from "./icon-button";
import { Input, InputGroup } from "./input";
import { type FieldSize, fieldSizes, fill } from "./input-utils";
import { floatingPanel } from "./overlay-styles";
import { Popover, PopoverPanel, PopoverTrigger } from "./popover";
import { SliderPlace, SliderRoot, SliderThumb } from "./slider";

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

const canPick = () => "EyeDropper" in window;

const thumb =
  "block size-4.5 rounded-full border-2 border-(--liteds-white) shadow-md outline-1 outline-fg/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** The panel of Color Picker, to use on its own in a sidebar or a theme editor. */
@Component({
  selector: "[liteColorPanel]",
  imports: [Icon, IconButton, Input, InputGroup, SliderPlace, SliderRoot, SliderThumb],
  host: { "data-slot": "color-panel", "[class]": "classes()" },
  template: `
    <div
      (pointerdown)="onDrag($event)"
      (pointermove)="onDrag($event)"
      [style]="{
        backgroundColor: 'hsl(' + hsv().h + ' 100% 50%)',
        backgroundImage: 'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
      }"
      class="relative h-36 cursor-crosshair touch-none rounded-md"
    >
      <div
        role="slider"
        tabindex="0"
        [attr.aria-label]="l().area"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="saturation()"
        [attr.aria-valuetext]="fill(l().areaValue, { saturation: saturation(), brightness: brightness() })"
        (keydown)="onKeyDown($event)"
        [style]="{ left: hsv().s * 100 + '%', top: (1 - hsv().v) * 100 + '%', backgroundColor: hex() }"
        [class]="cn(thumb, 'absolute -translate-1/2')"
      ></div>
    </div>
    <span
      liteSliderRoot
      [value]="[Math.round(hsv().h)]"
      max="359"
      (valueChange)="onSliderRootUpdateModelValue($event)"
      style="--radix-slider-thumb-transform: translateX(-50%)"
      class="relative flex h-4.5 touch-none items-center select-none"
    >
      <span
        data-orientation="horizontal"
        [style]="{ backgroundImage: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }"
        class="h-3 w-full cursor-pointer rounded-full"
      ></span>
      <span [liteSliderPlace]="0"
        ><span
          liteSliderThumb
          [attr.aria-label]="l().hue"
          [style]="{ backgroundColor: 'hsl(' + hsv().h + ' 100% 50%)' }"
          [class]="cn(thumb, 'block cursor-grab active:cursor-grabbing')"
        ></span
      ></span>
    </span>
    <div class="flex gap-2">
      <ng-template #leadingIconContent>
        <span [style]="{ backgroundColor: hex() }" class="size-4 rounded-sm border border-line"></span>
      </ng-template>
      <div liteInputGroup [leadingIcon]="leadingIconContent" size="sm" class="font-mono">
        <input
          liteInput
          size="sm"
          [aria-label]="l().hex"
          [attr.spellcheck]="false"
          autocomplete="off"
          [value]="draft() ?? hex().toUpperCase()"
          (input)="onInputInput($event)"
          (blur)="onInputBlur()"
          (keydown)="onInputKeydown($event)"
        />
      </div>
      @if (eyedropper()) {
        <button liteIconButton size="sm" variant="secondary" [aria-label]="l().pick" (click)="pick()">
          <svg [liteIcon]="eyedropperStrokeIcon"></svg>
        </button>
      }
    </div>
    @if (presets().length > 0) {
      <div role="group" [attr.aria-label]="l().presets" class="flex flex-wrap gap-1.5">
        @for (preset of presets(); track preset) {
          <button
            type="button"
            [attr.aria-label]="preset"
            [attr.aria-pressed]="readHex(preset) === hex()"
            (click)="setHex(readHex(preset) ?? hex())"
            [style]="{ backgroundColor: preset }"
            class="flex size-6 cursor-pointer items-center justify-center rounded-sm border border-fg/15 transition-transform hover:scale-110"
          >
            @if (readHex(preset) === hex()) {
              <svg
                [liteIcon]="checkStrokeIcon"
                [class]="
                  cn(
                    'size-3.5 animate-spring-in',
                    toHsv(hex()).v > 0.7 && toHsv(hex()).s < 0.5 ? 'text-(--liteds-neutral-950)' : 'text-(--liteds-white)'
                  )
                "
              ></svg>
            }
          </button>
        }
      </div>
    }
  `,
})
export class ColorPanel {
  /** Hex color, such as "#1955ff". */
  readonly value = model("#1955ff");
  /** Colors to choose with one press, such as the brand palette. */
  readonly presets = input<string[]>([]);
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly hex = computed(() => readHex(this.value()) ?? "#000000");
  // Gray has no hue and black has no saturation: remember the last ones so the thumbs don't jump.
  protected readonly hsv = linkedSignal<string, Hsv>({
    source: this.hex,
    computation: (hex, before) => (before && toHex(before.value) === hex ? before.value : toHsv(hex)),
  });
  protected readonly draft = signal<string | null>(null);
  protected readonly eyedropper = external(() => {}, canPick, false);
  protected change(next: Hsv) {
    this.hsv.set(next);
    this.draft.set(null);
    this.value.set(toHex(next));
  }
  protected setHex(next: string) {
    this.hsv.set(toHsv(next));
    this.value.set(next);
  }
  protected onDrag(event: PointerEvent) {
    if (event.type === "pointerdown") (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
    else if (!(event.currentTarget as HTMLDivElement).hasPointerCapture?.(event.pointerId)) return;
    const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
    const share = (at: number, size: number) => Math.min(1, Math.max(0, size ? at / size : 0));
    this.change({ ...this.hsv(), s: share(event.clientX - box.left, box.width), v: 1 - share(event.clientY - box.top, box.height) });
  }
  protected onKeyDown(event: KeyboardEvent) {
    const by = event.shiftKey ? 0.1 : 0.01;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, by], ArrowDown: [0, -by] }[event.key];
    if (!move) return;
    event.preventDefault();
    const keep = (n: number) => Math.min(1, Math.max(0, Math.round(n * 100) / 100));
    this.change({ ...this.hsv(), s: keep(this.hsv().s + move[0]), v: keep(this.hsv().v + move[1]) });
  }
  protected async pick() {
    const Dropper = (window as EyeDropperWindow).EyeDropper;
    if (!Dropper) return;
    try {
      const picked = readHex((await new Dropper().open()).sRGBHex);
      if (picked) this.setHex(picked);
    } catch {
      // Escape closes the eyedropper: nothing changes.
    }
  }
  protected readonly saturation = computed(() => Math.round(this.hsv().s * 100));
  protected readonly brightness = computed(() => Math.round(this.hsv().v * 100));
  protected onSliderRootUpdateModelValue(next: number[] | undefined) {
    if (next) this.change({ ...this.hsv(), h: next[0] });
  }
  protected onInputInput(event: Event) {
    this.draft.set((event.target as HTMLInputElement).value);
    const next = readHex((event.target as HTMLInputElement).value);
    // Three letters can be the start of six: wait for the blur before reading them as a short code.
    if (next && (event.target as HTMLInputElement).value.replace("#", "").trim().length === 6) this.setHex(next);
  }
  protected onInputBlur() {
    const next = readHex(this.draft() ?? "");
    if (next) this.setHex(next);
    this.draft.set(null);
  }
  protected onInputKeydown(event: KeyboardEvent) {
    const next = readHex(this.draft() ?? "");
    if (event.key !== "Enter" || !next) return;
    event.preventDefault();
    this.setHex(next);
    this.draft.set(null);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-60 flex-col gap-3", this.userClass()));
  protected readonly fill = fill;
  protected readonly cn = cn;
  protected readonly thumb = thumb;
  protected readonly Math = Math;
  protected readonly eyedropperStrokeIcon = eyedropperStrokeIcon;
  protected readonly readHex = readHex;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly toHsv = toHsv;
}

/** A color, shown as a swatch with its hex code. It opens a panel with an area, a hue slider, a hex field and presets. */
@Component({
  selector: "[liteColorPicker]",
  imports: [ColorPanel, Icon, PopoverPanel, Portal],
  host: { "[attr.aria-label]": "null", "[attr.name]": "null", "data-slot": "color-picker", "[class]": "classes()" },
  hostDirectives: [Popover, PopoverTrigger],
  template: `
    <span
      aria-hidden="true"
      [style]="value() ? { backgroundColor: value() } : undefined"
      [class]="cn('size-5 shrink-0 rounded-sm border border-fg/15', !value() && 'bg-muted')"
    ></span>
    @if (ariaLabel()) {
      <span class="sr-only">{{ ariaLabel() }}, </span>
    }
    <span [class]="cn('min-w-0 flex-1 truncate', value() ? 'font-mono' : 'text-fg-muted')">{{
      value() ? value().toUpperCase() : l().placeholder
    }}</span>
    <svg [liteIcon]="chevronDownStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>

    @if (name()) {
      <input type="hidden" [attr.name]="name()" [value]="value()" />
    }

    <div
      *litePortal
      litePopoverPanel
      [aria-label]="l().panel"
      align="start"
      [sideOffset]="4"
      [collisionPadding]="16"
      [class]="cn(floatingPanel, 'p-3')"
    >
      <div
        liteColorPanel
        [value]="value() || '#1955ff'"
        (valueChange)="value.set($event)"
        [presets]="presets() ?? []"
        [labels]="labels()"
      ></div>
    </div>
  `,
})
export class ColorPicker {
  protected readonly popover = inject(Popover);
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly name = input<string>();
  /** Hex color, such as "#1955ff". */
  readonly value = model("");
  readonly labels = input<Partial<typeof LABELS>>();
  /** Colors to choose with one press, such as the brand palette. */
  readonly presets = input<string[]>();
  readonly size = input<FieldSize>("md");
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-2.5 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link",
      fieldSizes[this.size()],
      this.userClass(),
    ),
  );
  protected readonly cn = cn;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly floatingPanel = floatingPanel;
}
