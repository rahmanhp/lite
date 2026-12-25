<script setup lang="ts">
import { MagnifyingStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import type { InputAttrs } from "../input-utils";
import CommandSearch from "./CommandSearch.vue";

/** The 48px search row; give it an `aria-label` or a visible label. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ InputAttrs {
  class?: HTMLAttributes["class"];
  /** What was typed. Leave it out to let Command keep it. */
  modelValue?: string;
}
const { class: className, modelValue } = defineProps<Props>();
const emit = defineEmits<{ "update:modelValue": [query: string] }>();
</script>

<template>
  <div data-slot="command-input" class="flex h-12 items-center gap-2.5 border-b border-line px-4">
    <MagnifyingStrokeIcon aria-hidden="true" class="size-4.5 shrink-0 text-fg-muted" />
    <CommandSearch
      :model-value="modelValue"
      :class="cn('h-full w-full min-w-0 bg-transparent text-body outline-none placeholder:text-fg-subtle', className)"
      v-bind="$attrs"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
