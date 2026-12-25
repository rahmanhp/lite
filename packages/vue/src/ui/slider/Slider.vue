<script setup lang="ts">
import { SliderRange, SliderRoot, type SliderRootProps, SliderThumb, SliderTrack } from "reka-ui";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Slider`: 4px `muted` track, `primary` range, 16px thumbs with a 2px `link` ring; Single or Range. */

interface Props extends /* @vue-ignore */ SliderRootProps {
  modelValue?: number[];
  defaultValue?: number[];
  class?: HTMLAttributes["class"];
  /** Accessible names of the thumbs, in order (one for Single, two for Range). */
  thumbLabels: string[];
}
const { modelValue: value, defaultValue, class: className, thumbLabels } = defineProps<Props>();

const count = computed(() => (value ?? defaultValue ?? [0]).length);
</script>

<template>
  <SliderRoot
    data-slot="slider"
    :model-value="value"
    :default-value="defaultValue"
    :class="
      cn(
        'relative flex h-5 w-full touch-none items-center select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )
    "
  >
    <SliderTrack class="relative h-1 grow overflow-hidden rounded-full bg-muted">
      <SliderRange class="absolute h-full rounded-full bg-primary" />
    </SliderTrack>
    <SliderThumb
      v-for="(_, i) in count"
      :key="i"
      :aria-label="thumbLabels[i]"
      class="block size-4 cursor-grab rounded-full border-2 border-link bg-bg transition-shadow focus-visible:ring-6 focus-visible:ring-ring/25 focus-visible:outline-none active:cursor-grabbing"
    />
  </SliderRoot>
</template>
