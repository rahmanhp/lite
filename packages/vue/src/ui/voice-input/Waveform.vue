<script setup lang="ts">
import { useTemplateRef, watchPostEffect } from "vue";
import { useAudioLevel } from "../audio-level";
import { BARS, STEP } from "./voice-input";

/** The last seconds of the voice as bars, newest on the right. Drawn outside Vue, one style change per bar. */

const { stream, level } = defineProps<{
  stream?: MediaStream | null;
  level?: number;
}>();

const root = useTemplateRef<HTMLSpanElement>("root");
let now = 0;
useAudioLevel(
  () => stream,
  (value) => {
    now = value;
  },
);
watchPostEffect(() => {
  if (level !== undefined) now = level;
});
watchPostEffect((onCleanup) => {
  const levels = new Array<number>(BARS).fill(0);
  const timer = setInterval(() => {
    levels.shift();
    levels.push(now);
    const bars = root.value?.children;
    if (bars) levels.forEach((value, i) => ((bars[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.1, value)})`));
  }, STEP);
  onCleanup(() => clearInterval(timer));
});
</script>

<template>
  <span ref="root" aria-hidden="true" class="flex h-7 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden">
    <span
      v-for="(_, i) in BARS"
      :key="i"
      class="h-full w-0.5 shrink-0 rounded-full bg-link transition-transform duration-(--duration-fast)"
      :style="{ transform: 'scaleY(0.1)', opacity: 0.3 + (0.7 * i) / BARS }"
    ></span>
  </span>
</template>
