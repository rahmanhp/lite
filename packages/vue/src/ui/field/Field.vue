<script setup lang="ts">
import { computed, type HTMLAttributes, provide, useId } from "vue";
import { cn } from "@/lib/cn";
import { FieldContext } from "./field";

/** Figma `Web / Field`: Label, control and help or error message, 6px apart. Wires ids and ARIA for you. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "id"> {
  class?: HTMLAttributes["class"];
  id?: string;
  /** Error state: the control gets `aria-invalid` and the message turns `danger` with a warning icon. */
  invalid?: boolean;
  disabled?: boolean;
}
const { class: className, id, invalid = false, disabled = false } = defineProps<Props>();

const autoId = useId();
const fieldId = computed(() => id ?? autoId);
provide(
  FieldContext,
  computed(() => ({ id: fieldId.value, messageId: `${fieldId.value}-message`, invalid, disabled })),
);
</script>

<template>
  <div data-slot="field" :data-disabled="disabled || undefined" :class="cn('group flex flex-col gap-1.5', className)">
    <slot />
  </div>
</template>
