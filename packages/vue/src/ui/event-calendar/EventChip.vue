<script setup lang="ts">
import type { CSSProperties, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { toneSoft } from "../data-utils";
import { type Placed, type Shared, when } from "./event-calendar";

const {
  event,
  shared,
  class: className,
  style,
} = defineProps<{
  event: Placed;
  shared: Shared;
  class?: HTMLAttributes["class"];
  style?: CSSProperties;
}>();
</script>

<template>
  <component
    :is="shared.onEventSelect ? 'button' : 'div'"
    :type="shared.onEventSelect ? 'button' : undefined"
    @click="shared.onEventSelect?.(event)"
    :title="event.title"
    :style="style"
    :class="
      cn(
        'rounded-sm text-left text-caption',
        shared.onEventSelect && 'cursor-pointer transition-[filter] hover:brightness-95 dark:hover:brightness-125',
        toneSoft[event.tone ?? 'blue'],
        className,
      )
    "
  >
    <slot>
      <span class="truncate font-medium">{{ event.title }}</span>
      <span class="sr-only">, {{ when(event, shared) }}</span>
    </slot>
  </component>
</template>
