<script setup lang="ts">
import { Label } from "../label";
import { useField } from "./field";

const { required, hint } = defineProps<{
  /** Adds a `danger` asterisk (hidden from screen readers: mark the control `required` too). */
  required?: boolean;
  /** Muted text after the label, such as "(optional)". */
  hint?: string;
}>();

const field = useField();
</script>

<template>
  <Label :for="field.id" :required="required" :hint="hint">
    <slot />
  </Label>
</template>
