<script setup lang="ts">
import { MagnifyingMinusStrokeIcon, MagnifyingPlusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, onMounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { Slider } from "../slider";
import { areaOf, type CropArea, LABELS, type View } from "./image-cropper";

/**
 * Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, zoom with the slider,
 * the wheel or two fingers. The picture always fills the frame.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  src: string;
  /** Width divided by height: 1 for a square, 16 / 9 for a cover. */
  aspect?: number;
  /** A round frame, for profile pictures. The crop itself is still a square. */
  round?: boolean;
  maxZoom?: number;
  labels?: Partial<typeof LABELS>;
}
const { class: className, src, aspect = 1, round = false, maxZoom = 4, labels } = defineProps<Props>();
const emit = defineEmits<{
  /** The crop, when the picture loads and after every change. Pass it to `cropImage`. */
  cropChange: [area: CropArea];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const size = shallowRef<{ width: number; height: number } | null>(null);
const view = shallowRef<View>({ x: 0.5, y: 0.5, zoom: 1 });
const moving = ref(false);
const stage = useTemplateRef<HTMLDivElement>("stage");
const frame = useTemplateRef<HTMLDivElement>("frame");
const picture = useTemplateRef<HTMLImageElement>("picture");
const fingers = new Map<number, { x: number; y: number }>();
const area = computed(() => size.value && areaOf(size.value, aspect, view.value));

watch(
  area,
  (now) => {
    if (now) emit("cropChange", now);
  },
  { flush: "post" },
);

// A picture that came with the page may have loaded before Vue was ready.
const load = () => {
  const image = picture.value;
  if (image?.naturalWidth) size.value = { width: image.naturalWidth, height: image.naturalHeight };
};
onMounted(() => {
  if (picture.value?.complete) load();
});

const zoomTo = (zoom: number) => (view.value = { ...view.value, zoom: Math.max(1, Math.min(maxZoom, zoom)) });
/** Moves the picture by pixels on the screen. */
const move = (dx: number, dy: number) => {
  const width = frame.value?.offsetWidth;
  const picture = size.value;
  if (!picture || !width) return;
  const now = view.value;
  const from = areaOf(picture, aspect, now);
  const scale = from.width / width;
  const next = areaOf(picture, aspect, {
    ...now,
    x: (from.x + from.width / 2 - dx * scale) / picture.width,
    y: (from.y + from.height / 2 - dy * scale) / picture.height,
  });
  view.value = { ...now, x: (next.x + next.width / 2) / picture.width, y: (next.y + next.height / 2) / picture.height };
};

const onWheel = (event: WheelEvent) => zoomTo(view.value.zoom * Math.exp(-event.deltaY / 400));

const onPointerDown = (event: PointerEvent) => {
  (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  moving.value = true;
};
const onPointerMove = (event: PointerEvent) => {
  const before = fingers.get(event.pointerId);
  if (!before) return;
  const now = { x: event.clientX, y: event.clientY };
  const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1];
  fingers.set(event.pointerId, now);
  if (!other) return move(now.x - before.x, now.y - before.y);
  const apart = (point: { x: number; y: number }) => Math.hypot(point.x - other.x, point.y - other.y) || 1;
  zoomTo((view.value.zoom * apart(now)) / apart(before));
};
const onPointerUp = (event: PointerEvent) => {
  fingers.delete(event.pointerId);
  moving.value = fingers.size > 0;
};
const onKeyDown = (event: KeyboardEvent) => {
  const step = event.shiftKey ? 40 : 10;
  const keys: Record<string, () => void> = {
    ArrowLeft: () => move(-step, 0),
    ArrowRight: () => move(step, 0),
    ArrowUp: () => move(0, -step),
    ArrowDown: () => move(0, step),
    "+": () => zoomTo(view.value.zoom + 0.1),
    "=": () => zoomTo(view.value.zoom + 0.1),
    "-": () => zoomTo(view.value.zoom - 0.1),
  };
  if (!keys[event.key]) return;
  event.preventDefault();
  keys[event.key]!();
};

function onSliderUpdateModelValue([zoom]: number[]) {
  if (zoom !== undefined) zoomTo(zoom);
}
</script>

<template>
  <div data-slot="image-cropper" :class="cn('flex w-full flex-col gap-4', className)">
    <div
      ref="stage"
      role="group"
      :aria-label="l.picture"
      :tabindex="0"
      @wheel.prevent="onWheel"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @keydown="onKeyDown"
      :class="
        cn(
          'relative flex h-72 touch-none items-center justify-center overflow-hidden rounded-lg border border-line bg-muted p-6 select-none',
          moving ? 'cursor-grabbing' : 'cursor-grab',
        )
      "
    >
      <div ref="frame" class="relative" :style="{ aspectRatio: aspect, width: `min(100%, calc(15rem * ${aspect}))` }">
        <img
          ref="picture"
          :src="src"
          alt=""
          :draggable="false"
          @load="load"
          :class="cn('absolute max-w-none', !area && 'invisible')"
          :style="
            area && size
              ? {
                  width: `${(size.width / area.width) * 100}%`,
                  height: `${(size.height / area.height) * 100}%`,
                  left: `${(-area.x / area.width) * 100}%`,
                  top: `${(-area.y / area.height) * 100}%`,
                }
              : undefined
          "
        />
        <div
          aria-hidden="true"
          :class="
            cn(
              'absolute inset-0 grid grid-cols-3 overflow-hidden shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-primary-fg',
              round ? 'rounded-full' : 'rounded-sm',
            )
          "
        >
          <!-- Lines in thirds while the picture moves, to line things up. -->
          <span
            v-for="(_, i) in 9"
            :key="i"
            :class="
              cn(
                'border-primary-fg/60 transition-opacity',
                i % 3 < 2 && 'border-r',
                i < 6 && 'border-b',
                moving ? 'opacity-100' : 'opacity-0',
              )
            "
          ></span>
        </div>
      </div>
    </div>
    <div class="flex items-center gap-3 text-fg-muted">
      <MagnifyingMinusStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
      <Slider
        :thumb-labels="[l.zoom]"
        :min="1"
        :max="maxZoom"
        :step="0.01"
        :model-value="[view.zoom]"
        @update:model-value="onSliderUpdateModelValue"
      />
      <MagnifyingPlusStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
    </div>
  </div>
</template>
