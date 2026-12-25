<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { LIGHT } from "./spotlight-card";

/** A card with a soft light under the mouse, on its face and on its border. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onPointermove"> {
  class?: HTMLAttributes["class"];
  onPointermove?: (event: PointerEvent) => void;
  /** How wide the light is, in px. */
  size?: number;
}
const { class: className, onPointermove: onPointerMove, size = 360 } = defineProps<Props>();

const at = "var(--spot-x, 50%) var(--spot-y, 0%)";

function onDivPointermove(event: PointerEvent) {
  onPointerMove?.(event);
  const card = event.currentTarget as HTMLDivElement;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
  card.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
}
</script>

<template>
  <div
    data-slot="spotlight-card"
    @pointermove="onDivPointermove"
    :class="cn('group/spotlight relative isolate flex flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-fg', className)"
  >
    <span
      aria-hidden="true"
      :class="cn(LIGHT, 'inset-0 -z-10')"
      :style="{
        backgroundImage: `radial-gradient(${size}px circle at ${at}, color-mix(in srgb, var(--color-link) 12%, transparent), transparent 70%)`,
      }"
    ></span>
    <span
      aria-hidden="true"
      :class="cn(LIGHT, '-inset-px p-px')"
      :style="{
        backgroundImage: `radial-gradient(${size * 0.7}px circle at ${at}, var(--color-link), transparent 70%)`,
        mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
      }"
    ></span>
    <slot />
  </div>
</template>
