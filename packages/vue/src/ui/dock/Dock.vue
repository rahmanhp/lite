<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { REACH } from "./dock";

/**
 * A row of big icons at the bottom of an app. The icon under the mouse grows, and its neighbors a little less. It stays
 * still on touch screens and with reduced motion.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onPointermove" | "onPointerenter" | "onPointerleave"> {
  class?: HTMLAttributes["class"];
  onPointermove?: (event: PointerEvent) => void;
  onPointerenter?: (event: PointerEvent) => void;
  onPointerleave?: (event: PointerEvent) => void;
  /** How much the item under the mouse grows: 1 turns it off. */
  magnify?: number;
}
const {
  class: className,
  onPointermove: onPointerMove,
  onPointerenter: onPointerEnter,
  onPointerleave: onPointerLeave,
  magnify = 1.4,
} = defineProps<Props>();

// The centers of the items at rest: measured once, because the items move while they grow.
let centers: { item: HTMLElement; x: number; width: number }[] = [];
const rest = () => {
  centers.forEach(({ item }) => item.style.removeProperty("--dock-scale"));
  centers = [];
};

function onNavPointerenter(event: PointerEvent) {
  onPointerEnter?.(event);
  if (magnify <= 1 || event.pointerType !== "mouse" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  centers = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[data-slot=dock-item]")].map((item) => {
    const box = item.getBoundingClientRect();
    return { item, x: box.left + box.width / 2, width: box.width };
  });
}

function onNavPointermove(event: PointerEvent) {
  onPointerMove?.(event);
  for (const { item, x, width } of centers) {
    const far = Math.min(1, Math.abs(event.clientX - x) / (width * REACH));
    item.style.setProperty("--dock-scale", String(1 + (magnify - 1) * Math.cos((far * Math.PI) / 2) ** 2));
  }
}

function onNavPointerleave(event: PointerEvent) {
  onPointerLeave?.(event);
  rest();
}
</script>

<template>
  <nav
    data-slot="dock"
    :class="cn('w-fit max-w-full rounded-xl border border-line bg-bg p-2 shadow-md', className)"
    @pointerenter="onNavPointerenter"
    @pointermove="onNavPointermove"
    @pointerleave="onNavPointerleave"
  >
    <ul class="flex h-11 items-end gap-1">
      <slot />
    </ul>
  </nav>
</template>
