<script setup lang="ts">
import { AnimatePresence, motion, MotionConfig } from "motion-v";
import { type HTMLAttributes, useId, useSlots } from "vue";
import { cn } from "@/lib/cn";
import { slotText } from "@/lib/slot-text";
import type { TextTag } from "../effect-utils";

/** Text that turns into the next text: letters in both slide to their new place, the others fade in and out. */

const { class: className, as: Tag = "span" } = defineProps<{
  class?: HTMLAttributes["class"];
  as?: TextTag;
}>();
const slots = useSlots();

const id = useId();
/** Each letter with a key that says which one it is of its kind, so that the same letters stay the same. */
const lettersOf = (text: string) => {
  const count: Record<string, number> = {};
  return [...text].map((letter) => {
    count[letter] = (count[letter] ?? 0) + 1;
    return { letter, key: `${letter}${count[letter]}` };
  });
};
</script>

<template>
  <component :is="Tag" data-slot="text-morph" :class="cn(className)">
    <span class="sr-only">
      <slot />
    </span>
    <MotionConfig reduced-motion="user" :transition="{ type: 'spring', stiffness: 320, damping: 30 }">
      <span aria-hidden="true" class="inline-block whitespace-pre">
        <AnimatePresence mode="popLayout" :initial="false">
          <motion.span
            v-for="{ letter, key } in lettersOf(slotText(slots))"
            :key="key"
            :layout-id="`${id}-${key}`"
            layout="position"
            :initial="{ opacity: 0, scale: 0.6 }"
            :animate="{ opacity: 1, scale: 1 }"
            :exit="{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }"
            class="inline-block"
            >{{ letter }}</motion.span
          >
        </AnimatePresence>
      </span>
    </MotionConfig>
  </component>
</template>
