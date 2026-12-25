<script setup lang="ts">
import type { HTMLAttributes, TextareaHTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { useControlled } from "../input-utils";

/** Figma `Web / Textarea`: 3 or 5 rows, the Input states, padding 8/12. */

interface Props extends /* @vue-ignore */ Omit<TextareaHTMLAttributes, "rows" | "value"> {
  rows?: number;
  class?: HTMLAttributes["class"];
  modelValue?: string | null;
  defaultValue?: string;
}
const { rows = 3, class: className, modelValue, defaultValue } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const value = useControlled<string | null | undefined>(
  () => modelValue,
  defaultValue,
  (next) => emit("update:modelValue", next ?? ""),
);
</script>

<template>
  <textarea
    data-slot="textarea"
    :rows="rows"
    :value="value"
    @input="value = ($event.target as HTMLTextAreaElement).value"
    :class="
      cn(
        'flex w-full min-w-0 resize-y rounded-md border border-line bg-bg px-3 py-2 text-small text-fg transition-colors placeholder:text-fg-subtle hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none aria-invalid:border-danger aria-invalid:focus-visible:ring-danger disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-fg-subtle',
        className,
      )
    "
  ></textarea>
</template>
