<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { SIZES, TONES } from "./status-indicator";

/**
 * A dot with a word: is it online, does it work, is it live. The neutral dot is an open ring, so "off" does not
 * depend on its color.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  tone?: keyof typeof TONES;
  /** Shows the dot alone, on an Avatar or in a tight table. */
  hideLabel?: boolean;
  /** Waves around the dot, for something that happens right now. */
  pulse?: boolean;
  size?: keyof typeof SIZES;
}
const { class: className, tone = "neutral", hideLabel = false, pulse = false, size = "md" } = defineProps<Props>();

const textDot = computed(() => SIZES[size]);
</script>

<template>
  <span data-slot="status-indicator" :data-tone="tone" :class="cn('inline-flex items-center font-medium text-fg', textDot[0], className)">
    <span aria-hidden="true" :class="cn('relative flex shrink-0 rounded-full', textDot[1], TONES[tone])">
      <span v-if="pulse" class="absolute inset-0 animate-ping rounded-full bg-current opacity-60"></span>
      <span :class="cn('relative size-full rounded-full', tone === 'neutral' ? 'border-[1.5px] border-current' : 'bg-current')"></span>
    </span>
    <span :class="cn(hideLabel && 'sr-only')">
      <slot />
    </span>
  </span>
</template>
