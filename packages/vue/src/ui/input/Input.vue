<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { type InputAttrs, useControlled } from "../input-utils";
import { ICON_PAD, ICON_POS, inputVariants } from "./input";

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ InputAttrs {
  class?: HTMLAttributes["class"];
  type?: string;
  size?: "sm" | "md" | "lg";
  modelValue?: string | number | null;
  defaultValue?: string | number;
  /** A 16px icon inside the field, before the value (decorative). */
  leadingIcon?: string;
}
const { class: className, type = "text", size, modelValue, defaultValue, leadingIcon } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();
const slots = defineSlots<{ leadingIcon?(): unknown }>();

const value = useControlled<string | number | null | undefined>(
  () => modelValue,
  defaultValue,
  (next) => emit("update:modelValue", String(next ?? "")),
);
// A file field has no value to set.
const model = computed(() => (type === "file" ? {} : { value: value.value }));
const icon = computed(() => Boolean(leadingIcon || slots.leadingIcon));
</script>

<template>
  <input
    v-if="!icon"
    data-slot="input"
    :type="type"
    @input="value = ($event.target as HTMLInputElement).value"
    :class="cn(inputVariants({ size }), className)"
    v-bind="{ ...model, ...$attrs }"
  />
  <div v-else data-slot="input-group" :class="cn('relative flex w-full', className)">
    <span
      aria-hidden="true"
      :class="cn('pointer-events-none absolute top-1/2 flex -translate-y-1/2 text-fg-muted [&_svg]:size-4', ICON_POS[size ?? 'md'])"
    >
      <slot name="leadingIcon">{{ leadingIcon }}</slot>
    </span>
    <input
      data-slot="input"
      :type="type"
      @input="value = ($event.target as HTMLInputElement).value"
      :class="cn(inputVariants({ size }), ICON_PAD[size ?? 'md'])"
      v-bind="{ ...model, ...$attrs }"
    />
  </div>
</template>
