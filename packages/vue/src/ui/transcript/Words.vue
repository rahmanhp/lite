<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import type { TranscriptSegment } from "./transcript";

/** The words of the segment that plays: said ones are dark, the rest is muted. */

const { segment, time } = defineProps<{
  segment: TranscriptSegment;
  time: number;
}>();

const words = computed(() => segment.text.split(/(?<=\s)/));
const length = computed(() => segment.text.length || 1);
// Without times per word, each word takes as long as its share of the letters.
const said = computed(() => ((time - segment.start) / Math.max(0.1, segment.end - segment.start)) * length.value);
/** Where each word starts, in letters. */
const starts = computed(() => words.value.map((_, i) => words.value.slice(0, i).join("").length));
</script>

<template>
  <span
    v-for="(word, i) in words"
    :key="i"
    :class="cn('transition-colors duration-(--duration-slow)', starts[i]! < said ? 'text-fg' : 'text-fg-muted')"
    >{{ word }}</span
  >
</template>
