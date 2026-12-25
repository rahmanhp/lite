<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { useControlled } from "../input-utils";
import { chip } from "./filter-chips";

/** One filter that is on or off. The check slides in, so on and off differ by more than color. */

interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "onClick"> {
  class?: HTMLAttributes["class"];
  onClick?: (event: MouseEvent) => void;
  modelValue?: boolean;
  defaultPressed?: boolean;
  /** How many results the filter gives. */
  count?: number;
  /** Shown while the chip is off; the check takes its place. */
  icon?: string;
}
const { class: className, onClick, modelValue: pressedProp = undefined, defaultPressed = false, count, icon } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [pressed: boolean];
}>();

const pressed = useControlled(
  () => pressedProp,
  defaultPressed,
  (next) => emit("update:modelValue", next),
);

function onButtonClick(event: MouseEvent) {
  onClick?.(event);
  if (!event.defaultPrevented) pressed.value = !pressed.value;
}
</script>

<template>
  <button type="button" data-slot="filter-chip" :aria-pressed="pressed" @click="onButtonClick" :class="cn(chip(pressed), className)">
    <span
      aria-hidden="true"
      :class="
        cn(
          'flex overflow-hidden transition-[width,margin] duration-(--duration-spring-snappy) ease-spring-snappy',
          pressed || icon || $slots.icon ? 'mr-1.5 -ml-0.5 w-4' : 'w-0',
        )
      "
    >
      <CheckStrokeIcon v-if="pressed" class="animate-spring-in" />
      <slot v-else name="icon">{{ icon }}</slot>
    </span>
    <slot />
    <span v-if="count !== undefined" :class="cn('ml-1.5 font-regular tabular-nums', !pressed && 'text-fg-muted')">{{ count }}</span>
  </button>
</template>
