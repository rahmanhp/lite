<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/**
 * Figma `Web / Typing Indicator`: three dots in a message-shaped bubble (36px, radius xl, `muted`), with an optional
 * label. It fades in after 300ms, so a fast reply never makes it flash.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  /** Text next to the dots, such as "Thinking". */
  label?: string;
}
const { class: className, ariaLabel: name = "Typing", label } = defineProps<Props>();
</script>

<template>
  <div
    data-slot="typing-indicator"
    role="status"
    :class="
      cn(
        'inline-flex h-9 w-fit animate-typing-in items-center gap-2.5 rounded-xl bg-muted px-3 text-small text-fg-muted motion-reduce:animate-none',
        className,
      )
    "
  >
    <span aria-hidden="true" class="flex items-center gap-1">
      <span
        v-for="delay in ['', '[animation-delay:150ms]', '[animation-delay:300ms]']"
        :key="delay"
        :class="cn('size-1.5 animate-typing-dot rounded-full bg-fg-muted motion-reduce:animate-none', delay)"
      ></span>
    </span>
    <span v-if="label">{{ label }}</span>
    <span v-else class="sr-only">{{ name }}</span>
  </div>
</template>
