<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import { type Source, TONES } from "./sources";

const {
  source,
  index,
  class: className,
} = defineProps<{
  source: Source;
  index: number;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <span
    aria-hidden="true"
    :class="
      cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full text-caption font-medium [&_img]:size-full [&_svg]:size-3',
        TONES[index % TONES.length],
        className,
      )
    "
  >
    <RenderNode :node="source.icon ?? source.title.charAt(0).toUpperCase()" />
  </span>
</template>
