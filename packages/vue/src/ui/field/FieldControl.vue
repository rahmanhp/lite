<script setup lang="ts">
import { Slot } from "reka-ui";
import { computed } from "vue";
import { useField } from "./field";

/** Wraps the control (Input, Textarea, a Select trigger…) and passes it the field's id, state and description. */

const field = useField();
// `disabled` is not an HTMLElement attribute in the Slot's types, but every form control takes it.
const state = computed<Record<string, unknown>>(() => ({
  "aria-invalid": field.value.invalid || undefined,
  disabled: field.value.disabled || undefined,
}));
</script>

<template>
  <Slot :id="field.id" :aria-describedby="field.messageId" v-bind="state">
    <slot />
  </Slot>
</template>
