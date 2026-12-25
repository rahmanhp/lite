<script setup lang="ts">
import { Label, type LabelProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Label`: Default, Required (`*` in `danger`), Optional (muted hint). Body/Small Medium. */

interface Props extends /* @vue-ignore */ LabelProps {
  class?: HTMLAttributes["class"];
  /** Adds a `danger` asterisk (hidden from screen readers: mark the control `required` too). */
  required?: boolean;
  /** Muted text after the label, such as "(optional)". */
  hint?: string;
}
const { class: className, required, hint } = defineProps<Props>();
</script>

<template>
  <Label
    data-slot="label"
    :class="
      cn(
        'inline-flex items-center gap-1 text-small font-medium text-fg select-none peer-disabled:opacity-50 group-data-[disabled=true]:opacity-50',
        className,
      )
    "
  >
    <slot />
    <span v-if="required" aria-hidden="true" class="text-danger">*</span>
    <span v-if="hint || $slots.hint" class="font-regular text-fg-muted">
      <slot name="hint">{{ hint }}</slot>
    </span>
  </Label>
</template>
