<script setup lang="ts">
import { type ComponentPublicInstance, type HTMLAttributes, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { elementOf } from "@/lib/focus";
import { Button } from "../button";
import { isCalm } from "../effect-utils";

/** A button that leans towards the mouse when it comes near, and springs back. It stays put for touch and keyboard. */

/** Passed on as they are. */
interface Inherited {
  /** Render the child element (a link, for example) with the button's styles instead of a `<button>`. */
  asChild?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "danger" | "secondary" | "ghost";
}
interface Props extends /* @vue-ignore */ Inherited {
  class?: HTMLAttributes["class"];
  /** How near the mouse has to be, in px from the edge. */
  reach?: number;
  /** How much of the way it follows, from 0 to 1. */
  strength?: number;
}
const { class: className, reach = 48, strength = 0.3 } = defineProps<Props>();

const ref = useTemplateRef<ComponentPublicInstance>("ref");
watchPostEffect((onCleanup) => {
  const onMove = (event: PointerEvent) => {
    const button = elementOf<HTMLButtonElement>(ref.value);
    if (!button || event.pointerType !== "mouse") return;
    // Its own place on the page, without the step it already took.
    const [dx, dy] = (button.style.translate || "0px 0px").split(" ").map(parseFloat);
    const box = button.getBoundingClientRect();
    const x = event.clientX - (box.left - (dx || 0) + box.width / 2);
    const y = event.clientY - (box.top - (dy || 0) + box.height / 2);
    const near = Math.abs(x) < box.width / 2 + reach && Math.abs(y) < box.height / 2 + reach && !button.disabled && !isCalm();
    const next = near ? `${(x * strength).toFixed(1)}px ${(y * strength).toFixed(1)}px` : "";
    if (button.style.translate !== next) button.style.translate = next;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  onCleanup(() => window.removeEventListener("pointermove", onMove));
});
</script>

<template>
  <Button
    ref="ref"
    data-slot="magnetic-button"
    :class="cn('transition-[translate,background-color] duration-(--duration-spring-snappy) ease-spring-snappy', className)"
  >
    <slot />
  </Button>
</template>
