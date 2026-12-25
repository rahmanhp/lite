<script setup lang="ts">
import { type HTMLAttributes, onBeforeUnmount, onMounted, onUpdated, ref, useSlots, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { slotText } from "@/lib/slot-text";
import { isCalm, type TextTag, useInView } from "../effect-utils";
import { LETTERS } from "./text-scramble";

/**
 * Text whose letters roll through random signs until they are right, from left to right. Every letter keeps its own
 * width, so nothing around it moves.
 */

const {
  class: className,
  onPointerenter: onPointerEnter,
  as: Tag = "span",
  trigger = "view",
  duration = 900,
  letters = LETTERS,
} = defineProps<{
  class?: HTMLAttributes["class"];
  onPointerenter?: (event: PointerEvent) => void;
  as?: TextTag;
  /** Starts when the text comes on the screen, or when the mouse is on it. A new text always starts it. */
  trigger?: "view" | "hover";
  /** Milliseconds until every letter is right. */
  duration?: number;
  /** The signs it picks from. */
  letters?: string;
}>();
const slots = useSlots();

const root = useTemplateRef<HTMLElement>("root");
const seen = useInView(root);
const rolling = ref<string | null>(null);
let frame = 0;

const roll = () => {
  cancelAnimationFrame(frame);
  if (isCalm()) return;
  const text = slotText(slots);
  const start = performance.now();
  let last = 0;
  const step = (now: number) => {
    const done = Math.max(0, (now - start) / duration);
    if (done >= 1) {
      rolling.value = null;
      return;
    }
    if (now - last > 45) {
      last = now;
      const right = Math.floor(done * text.length);
      rolling.value = [...text]
        .map((letter, i) => (i < right || /\s/.test(letter) ? letter : letters[Math.floor(Math.random() * letters.length)]))
        .join("");
    }
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
};

// It rolls when it comes on the screen, and again for a new text.
let text = "";
let first = true;
const start = () => {
  if (!seen.value) return;
  if (trigger === "view" || !first) roll();
  first = false;
};
onMounted(() => (text = slotText(slots)));
onUpdated(() => {
  const next = slotText(slots);
  if (next === text) return;
  text = next;
  start();
});
watch([seen, () => trigger, () => duration, () => letters], start, { flush: "post" });
onBeforeUnmount(() => cancelAnimationFrame(frame));

/** Words and the spaces between them, each letter with the sign it shows now, so that words never break. */
const partsOf = (text: string) => {
  // While a new text comes in, the old roll can be of another length.
  const shown = rolling.value?.length === text.length ? rolling.value : null;
  let from = 0;
  return text.split(/(\s+)/).map((word) => {
    const at = from;
    from += word.length;
    return { word, letters: [...word].map((letter, i) => ({ letter, now: shown?.[at + i] ?? letter })) };
  });
};

function onPointerenter(event: PointerEvent) {
  onPointerEnter?.(event);
  if (trigger === "hover") roll();
}
</script>

<template>
  <component
    :is="Tag"
    ref="root"
    data-slot="text-scramble"
    :data-rolling="rolling !== null || undefined"
    :class="cn(className)"
    @pointerenter="onPointerenter"
  >
    <span class="sr-only">
      <slot />
    </span>
    <span aria-hidden="true">
      <template v-for="({ word, letters: signs }, w) in partsOf(slotText(slots))" :key="w">
        <template v-if="/^\s*$/.test(word)">{{ word }}</template>
        <span v-else class="inline-block whitespace-nowrap">
          <span v-for="({ letter, now }, i) in signs" :key="i" class="relative inline-block">
            <span :class="cn(now !== letter && 'invisible')">{{ letter }}</span>
            <span v-if="now !== letter" class="absolute inset-0 flex justify-center text-fg-muted">{{ now }}</span>
          </span>
        </span>
      </template>
    </span>
  </component>
</template>
