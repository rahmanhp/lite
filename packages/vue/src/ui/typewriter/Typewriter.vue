<script setup lang="ts">
import { computed, type HTMLAttributes, shallowRef, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { useCalm, useInView } from "../effect-utils";

/** Words that are typed and erased, one after the other. Screen readers hear all of them once, as a list. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The words or sentences it types, one after the other. */
  words: string[];
  /** Milliseconds for a letter. Erasing takes half of it. */
  speed?: number;
  /** Milliseconds a finished word stays. */
  pause?: number;
  /** Starts again after the last one. Without it, the last one stays. */
  loop?: boolean;
  /** Hides the cursor. */
  hideCursor?: boolean;
}
const { class: className, words, speed = 70, pause = 1800, loop = true, hideCursor = false } = defineProps<Props>();

const root = useTemplateRef<HTMLSpanElement>("root");
const seen = useInView(root, false);
const calm = useCalm();
const state = shallowRef({ word: 0, length: 0, erasing: false });
const text = computed(() => words[state.value.word % words.length] ?? "");
const last = computed(() => !loop && state.value.word >= words.length - 1);
const full = computed(() => state.value.length >= text.value.length);
const ended = computed(() => full.value && !state.value.erasing && (last.value || words.length < 2));

watchPostEffect((onCleanup) => {
  if (!seen.value || calm.value || ended.value) return;
  const { word, length, erasing } = state.value;
  const wait = erasing ? speed / 2 : full.value ? pause : speed;
  const timer = setTimeout(() => {
    if (!erasing && !full.value) state.value = { word, length: length + 1, erasing };
    else if (length > 0) state.value = { word, length: length - 1, erasing: true };
    else state.value = { word: (word + 1) % words.length, length: 0, erasing: false };
  }, wait);
  onCleanup(() => clearTimeout(timer));
});
</script>

<template>
  <span ref="root" data-slot="typewriter" :class="cn(className)">
    <span class="sr-only">{{ words.join(", ") }}</span>
    <span aria-hidden="true"
      >{{ calm ? words[0] : text.slice(0, state.length)
      }}<span
        v-if="!hideCursor"
        :class="cn('ml-[0.06em] inline-block h-[1.05em] w-[0.08em] min-w-px translate-y-[0.18em] bg-link', full && 'animate-blink')"
      ></span>
      <!-- Keeps the height of the line while nothing is typed. -->{{ "\u200b" }}</span
    >
  </span>
</template>
