<script setup lang="ts">
import { Button } from "../button";
import { type ConfettiOptions, fireConfetti } from "./confetti";

/** A button that throws confetti from itself. */

/** Passed on as they are. */
interface Inherited {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "danger" | "secondary" | "ghost";
  /** Render the child element (a link, for example) with the button's styles instead of a `<button>`. */
  asChild?: boolean;
}
interface Props extends /* @vue-ignore */ Inherited {
  onClick?: (event: MouseEvent) => void;
  options?: ConfettiOptions;
}
const { onClick, options } = defineProps<Props>();

function onButtonClick(event: MouseEvent) {
  onClick?.(event);
  if (event.defaultPrevented) return;
  const box = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
  fireConfetti({ x: box.left + box.width / 2, y: box.top, ...options });
}
</script>

<template>
  <Button data-slot="confetti-button" @click="onButtonClick">
    <slot />
  </Button>
</template>
