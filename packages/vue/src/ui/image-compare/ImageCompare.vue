<script setup lang="ts">
import { CaretLeftRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { fill } from "../input-utils";
import { LABELS, LAYER, TAG } from "./image-compare";

/** Two versions of one picture on top of each other, with a line people drag to see more of one or the other. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The first image, on the left: an `<img>` with an `alt`, or anything of the same size. */
  before?: string;
  after?: string;
  /** Where the line starts, from 0 to 100. */
  defaultPosition?: number;
  /** The names of the two sides, in the corners. */
  tags?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, before, after, defaultPosition = 50, tags = true, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const at = ref(defaultPosition);
</script>

<template>
  <div
    data-slot="image-compare"
    :class="
      cn(
        'relative aspect-16/9 w-full overflow-hidden rounded-lg bg-muted select-none has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
        className,
      )
    "
  >
    <div :class="LAYER">
      <slot name="after">{{ after }}</slot>
    </div>
    <div :class="LAYER" :style="{ clipPath: `inset(0 ${100 - at}% 0 0)` }">
      <slot name="before">{{ before }}</slot>
    </div>
    <div v-if="tags" aria-hidden="true">
      <span :class="cn(TAG, 'left-3', at < 15 && 'opacity-0')">{{ l.before }}</span>
      <span :class="cn(TAG, 'right-3', at > 85 && 'opacity-0')">{{ l.after }}</span>
    </div>
    <span aria-hidden="true" class="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-(--liteds-white) shadow-md" :style="{ left: `${at}%` }">
      <span
        class="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-(--liteds-white) text-(--liteds-neutral-900) shadow-md"
      >
        <CaretLeftRightStrokeIcon class="size-4.5" />
      </span>
    </span>
    <!-- A native slider over the whole picture: mouse, touch and keys work, and a finger can still scroll the page. -->
    <input
      type="range"
      :min="0"
      :max="100"
      :step="1"
      :value="at"
      :aria-label="l.slider"
      :aria-valuetext="fill(l.value, { value: at, before: l.before })"
      @input="at = Number(($event.target as HTMLInputElement).value)"
      class="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
    />
  </div>
</template>
