<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { isCalm } from "../effect-utils";

/** A card that leans towards the mouse, as if it had a depth. On touch screens and with reduced motion it lies flat. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onPointermove" | "onPointerleave"> {
  class?: HTMLAttributes["class"];
  onPointermove?: (event: PointerEvent) => void;
  onPointerleave?: (event: PointerEvent) => void;
  /** The steepest angle, in degrees. */
  max?: number;
  /** A soft light that moves with the angle. */
  glare?: boolean;
}
const { class: className, onPointermove: onPointerMove, onPointerleave: onPointerLeave, max = 8, glare = true } = defineProps<Props>();

function onDivPointermove(event: PointerEvent) {
  onPointerMove?.(event);
  if (event.pointerType !== "mouse" || isCalm()) return;
  const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  const { style } = event.currentTarget as HTMLDivElement;
  style.setProperty("--tilt-x", `${(-y * 2 * max).toFixed(2)}deg`);
  style.setProperty("--tilt-y", `${(x * 2 * max).toFixed(2)}deg`);
  style.setProperty("--glare-x", `${Math.round((x + 0.5) * 100)}%`);
  style.setProperty("--glare-y", `${Math.round((y + 0.5) * 100)}%`);
}

function onDivPointerleave(event: PointerEvent) {
  onPointerLeave?.(event);
  for (const name of ["--tilt-x", "--tilt-y"]) (event.currentTarget as HTMLDivElement).style.removeProperty(name);
}
</script>

<template>
  <div data-slot="tilt-card" class="group/tilt flex perspective-distant" @pointermove="onDivPointermove" @pointerleave="onDivPointerleave">
    <div
      :class="
        cn(
          'relative w-full overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-sm transition-[transform,box-shadow] duration-(--duration-slow) ease-out transform-3d group-hover/tilt:shadow-lg',
          className,
        )
      "
      :style="{ transform: 'rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))' }"
    >
      <slot />
      <span
        v-if="glare"
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-(--duration-slower) group-hover/tilt:opacity-100 motion-reduce:hidden pointer-coarse:hidden"
        :style="{
          backgroundImage: 'radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 0%), rgb(255 255 255 / 0.22), transparent 55%)',
        }"
      ></span>
    </div>
  </div>
</template>
