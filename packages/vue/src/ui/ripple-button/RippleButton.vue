<script setup lang="ts">
import { type HTMLAttributes, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import type { Ripple } from "./ripple-button";

/** A button with a wave that spreads from where it is pressed. From the keyboard it starts in the middle. */

/** Passed on as they are. */
interface Inherited {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "danger" | "secondary" | "ghost";
}
interface Props extends /* @vue-ignore */ Inherited {
  class?: HTMLAttributes["class"];
  onClick?: (event: MouseEvent) => void;
}
const { class: className, onClick } = defineProps<Props>();

const ripples = shallowRef<Ripple[]>([]);
let next = 0;

function onButtonClick(event: MouseEvent) {
  const box = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
  // A press with Enter or Space has no place of its own.
  const keyboard = event.detail === 0;
  const x = keyboard ? box.width / 2 : event.clientX - box.left;
  const y = keyboard ? box.height / 2 : event.clientY - box.top;
  const size = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
  next += 1;
  ripples.value = [...ripples.value, { id: next, x, y, size }];
  onClick?.(event);
}
</script>

<template>
  <Button data-slot="ripple-button" :class="cn('relative isolate overflow-hidden', className)" @click="onButtonClick">
    <span
      v-for="{ id, x, y, size } in ripples"
      :key="id"
      aria-hidden="true"
      data-slot="ripple"
      class="pointer-events-none absolute -z-10 animate-ripple rounded-full bg-current"
      :style="{ left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` }"
      @animationend="ripples = ripples.filter((ripple) => ripple.id !== id)"
    ></span>
    <slot />
  </Button>
</template>
