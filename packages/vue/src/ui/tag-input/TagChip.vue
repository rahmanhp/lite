<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** One value inside a field, with a button to remove it. Shared by Tag Input, People Picker and Mention Input. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Picture before the text, such as an avatar. */
  leading?: string;
  invalid?: boolean;
  /** Shows the remove button when set. */
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
}
const { class: className, leading, invalid, onRemove, removeLabel, disabled } = defineProps<Props>();
const emit = defineEmits<{
  /** Arrow keys and Backspace on the remove button. */
  keyDown: [event: KeyboardEvent];
}>();
</script>

<template>
  <li
    data-slot="tag-chip"
    :class="
      cn(
        'flex h-6 max-w-full min-w-0 animate-spring-in items-center gap-1 rounded-sm bg-muted text-caption text-fg has-[button:focus-visible]:bg-primary-subtle',
        leading || $slots.leading ? 'pl-0.5' : 'pl-2',
        (!onRemove || disabled) && 'pr-2',
        disabled && 'border border-line bg-transparent text-fg-muted',
        invalid && 'bg-danger-subtle text-danger',
        className,
      )
    "
  >
    <slot name="leading">{{ leading }}</slot>
    <span class="truncate">
      <slot />
    </span>
    <!-- Backspace and the arrow keys reach it from the field, so the tags don't add stops to the Tab order. -->
    <button
      v-if="onRemove && !disabled"
      type="button"
      :tabindex="-1"
      data-slot="tag-chip-remove"
      :aria-label="removeLabel"
      @click="onRemove"
      @keydown="emit('keyDown', $event)"
      class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-current opacity-70 hover:opacity-100 focus-visible:-outline-offset-2 focus-visible:opacity-100"
    >
      <CancelStrokeIcon aria-hidden="true" class="size-3" />
    </button>
  </li>
</template>
