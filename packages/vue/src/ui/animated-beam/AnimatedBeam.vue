<script setup lang="ts">
import { computed, type CSSProperties, type HTMLAttributes, ref, type SVGAttributes, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import type { Place } from "./animated-beam";

/** A line between two things on the page, with light that runs along it. It follows them when the page changes size. */

interface Props extends /* @vue-ignore */ Omit<SVGAttributes, "style" | "from" | "to"> {
  style?: CSSProperties;
  class?: HTMLAttributes["class"];
  /** The box around both ends. It needs `relative`. */
  container: Place;
  from: Place;
  to: Place;
  /** How far the line bends, in px. Negative bends it down. */
  curve?: number;
  /** Seconds for one trip of the light. */
  duration?: number;
  /** Seconds before the first trip. */
  delay?: number;
  /** The light goes from `to` back to `from`. */
  reverse?: boolean;
}
const { style, class: className, container, from, to, curve = 0, duration = 3, delay = 0, reverse = false } = defineProps<Props>();

const line = ref("");

watchPostEffect((onCleanup) => {
  const box = container;
  const [a, b, bend] = [from, to, curve];
  if (!box || !a || !b) return;
  const measure = () => {
    const base = box.getBoundingClientRect();
    const center = (element: HTMLElement) => {
      const r = element.getBoundingClientRect();
      const round = (n: number) => Math.round(n * 10) / 10;
      return { x: round(r.left - base.left - box.clientLeft + r.width / 2), y: round(r.top - base.top - box.clientTop + r.height / 2) };
    };
    const [start, end] = [center(a), center(b)];
    line.value = `M ${start.x},${start.y} Q ${(start.x + end.x) / 2},${(start.y + end.y) / 2 - bend} ${end.x},${end.y}`;
  };
  const frame = requestAnimationFrame(measure);
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
  for (const element of [box, a, b]) observer?.observe(element);
  onCleanup(() => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
  });
});

const light = "animate-beam fill-none [animation-fill-mode:backwards]";
const move = computed<CSSProperties>(() => ({ animationDelay: `${delay}s`, animationDirection: reverse ? "reverse" : undefined }));
</script>

<template>
  <svg
    aria-hidden="true"
    data-slot="animated-beam"
    :class="cn('pointer-events-none absolute inset-0 size-full overflow-visible text-link', className)"
    :style="{ '--effect-duration': `${duration}s`, ...style }"
  >
    <template v-if="line">
      <path :d="line" :stroke-width="1.5" class="fill-none stroke-line"></path>
      <!-- A long soft tail and a short bright head. Outside its trip the light stands before the start of the line. -->
      <path
        :d="line"
        :pathLength="1"
        :stroke-width="2"
        stroke-dasharray="0.3 2"
        :stroke-dashoffset="0.3"
        stroke="currentColor"
        :opacity="0.35"
        :class="light"
        :style="move"
      ></path>
      <path
        :d="line"
        :pathLength="1"
        :stroke-width="2"
        stroke-dasharray="0 0.1 0.12 2"
        :stroke-dashoffset="0.3"
        stroke="currentColor"
        :class="light"
        :style="move"
      ></path>
    </template>
  </svg>
</template>
