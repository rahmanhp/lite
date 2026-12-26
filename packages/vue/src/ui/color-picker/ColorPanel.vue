<script setup lang="ts">
import { CheckStrokeIcon, EyedropperStrokeIcon } from "@liteds/icons-vue";
import { SliderRoot, SliderThumb, SliderTrack } from "reka-ui";
import { computed, type HTMLAttributes, ref, shallowRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { useExternal } from "@/lib/external";
import { IconButton } from "../icon-button";
import { Input } from "../input";
import { fill, useControlled } from "../input-utils";
import { canPick, type EyeDropperWindow, type Hsv, LABELS, readHex, toHex, toHsv } from "./color-picker";

/** The panel of Color Picker, to use on its own in a sidebar or a theme editor. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Hex color, such as "#1955ff". */
  modelValue?: string;
  defaultValue?: string;
  /** Colors to choose with one press, such as the brand palette. */
  presets?: string[];
  labels?: Partial<typeof LABELS>;
}
const { class: className, modelValue: valueProp, defaultValue = "#1955ff", presets = [], labels } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [hex: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const hex = computed(() => readHex(value.value) ?? "#000000");
// Gray has no hue and black has no saturation: remember the last ones so the thumbs don't jump.
const hsv = shallowRef(toHsv(hex.value));
const draft = ref<string | null>(null);
watch(hex, (next) => {
  if (toHex(hsv.value) !== next) hsv.value = toHsv(next);
});
const eyedropper = useExternal(() => {}, canPick, false);

const change = (next: Hsv) => {
  hsv.value = next;
  draft.value = null;
  value.value = toHex(next);
};
const setHex = (next: string) => {
  hsv.value = toHsv(next);
  value.value = next;
};
const onDrag = (event: PointerEvent) => {
  if (event.type === "pointerdown") (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
  else if (!(event.currentTarget as HTMLDivElement).hasPointerCapture?.(event.pointerId)) return;
  const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
  const share = (at: number, size: number) => Math.min(1, Math.max(0, size ? at / size : 0));
  change({ ...hsv.value, s: share(event.clientX - box.left, box.width), v: 1 - share(event.clientY - box.top, box.height) });
};
const onKeyDown = (event: KeyboardEvent) => {
  const by = event.shiftKey ? 0.1 : 0.01;
  const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, by], ArrowDown: [0, -by] }[event.key];
  if (!move) return;
  event.preventDefault();
  const keep = (n: number) => Math.min(1, Math.max(0, Math.round(n * 100) / 100));
  change({ ...hsv.value, s: keep(hsv.value.s + move[0]!), v: keep(hsv.value.v + move[1]!) });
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
const saturation = computed(() => Math.round(hsv.value.s * 100));
const brightness = computed(() => Math.round(hsv.value.v * 100));
const thumb =
  "block size-4.5 rounded-full border-2 border-(--liteds-white) shadow-md outline-1 outline-fg/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function onSliderRootUpdateModelValue(next: number[] | undefined) {
  if (next) change({ ...hsv.value, h: next[0]! });
}

function onInputInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value;
  const next = readHex((event.target as HTMLInputElement).value);
  // Three letters can be the start of six: wait for the blur before reading them as a short code.
  if (next && (event.target as HTMLInputElement).value.replace("#", "").trim().length === 6) setHex(next);
}

function onInputBlur() {
  const next = draft.value === null ? null : readHex(draft.value);
  if (next) setHex(next);
  draft.value = null;
}

function onInputKeydown(event: KeyboardEvent) {
  const next = draft.value === null ? null : readHex(draft.value);
  if (event.key !== "Enter" || !next) return;
  event.preventDefault();
  setHex(next);
  draft.value = null;
}
</script>

<template>
  <div data-slot="color-panel" :class="cn('flex w-60 flex-col gap-3', className)">
    <div
      @pointerdown="onDrag"
      @pointermove="onDrag"
      :style="{
        backgroundColor: `hsl(${hsv.h} 100% 50%)`,
        backgroundImage: 'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
      }"
      class="relative h-36 cursor-crosshair touch-none rounded-md"
    >
      <div
        role="slider"
        :tabindex="0"
        :aria-label="l.area"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="saturation"
        :aria-valuetext="fill(l.areaValue, { saturation, brightness })"
        @keydown="onKeyDown"
        :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }"
        :class="cn(thumb, 'absolute -translate-1/2')"
      ></div>
    </div>
    <SliderRoot
      :model-value="[Math.round(hsv.h)]"
      :max="359"
      @update:model-value="onSliderRootUpdateModelValue"
      class="relative flex h-4.5 touch-none items-center select-none"
    >
      <SliderTrack
        :style="{ backgroundImage: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }"
        class="h-3 w-full cursor-pointer rounded-full"
      />
      <SliderThumb
        :aria-label="l.hue"
        :style="{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }"
        :class="cn(thumb, 'cursor-grab active:cursor-grabbing')"
      />
    </SliderRoot>
    <div class="flex gap-2">
      <Input
        size="sm"
        :aria-label="l.hex"
        :spellcheck="false"
        autocomplete="off"
        :value="draft ?? hex.toUpperCase()"
        @input="onInputInput"
        @blur="onInputBlur"
        @keydown="onInputKeydown"
        class="font-mono"
      >
        <template #leadingIcon><span :style="{ backgroundColor: hex }" class="size-4 rounded-sm border border-line"></span></template>
      </Input>
      <IconButton v-if="eyedropper" size="sm" variant="secondary" :aria-label="l.pick" @click="pick">
        <EyedropperStrokeIcon />
      </IconButton>
    </div>
    <div v-if="presets.length > 0" role="group" :aria-label="l.presets" class="flex flex-wrap gap-1.5">
      <button
        v-for="preset in presets"
        :key="preset"
        type="button"
        :aria-label="preset"
        :aria-pressed="readHex(preset) === hex"
        @click="setHex(readHex(preset) ?? hex)"
        :style="{ backgroundColor: preset }"
        class="flex size-6 cursor-pointer items-center justify-center rounded-sm border border-fg/15 transition-transform hover:scale-110"
      >
        <CheckStrokeIcon
          v-if="readHex(preset) === hex"
          aria-hidden="true"
          :class="
            cn(
              'size-3.5 animate-spring-in',
              toHsv(hex).v > 0.7 && toHsv(hex).s < 0.5 ? 'text-(--liteds-neutral-950)' : 'text-(--liteds-white)',
            )
          "
        />
      </button>
    </div>
  </div>
</template>
