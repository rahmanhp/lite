<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { OTPInput } from "vue-input-otp";
import { cn } from "@/lib/cn";
import { useControlled } from "../input-utils";

/** Figma `Web / Input OTP`: one field split into 40×44 slots (H5 digits); Empty, Filled, Error (`aria-invalid`). */

defineOptions({ inheritAttrs: false });
const {
  class: className,
  containerClass,
  maxlength,
  modelValue,
  defaultValue = "",
} = defineProps<{
  class?: HTMLAttributes["class"];
  containerClass?: HTMLAttributes["class"];
  /** How many digits the code has. */
  maxlength: number;
  modelValue?: string;
  defaultValue?: string;
}>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
  /** Every slot is filled in. */
  complete: [value: string];
}>();

const value = useControlled(
  () => modelValue,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
</script>

<template>
  <OTPInput
    v-model="value"
    data-slot="input-otp"
    :maxlength="maxlength"
    :container-class="cn('group/otp flex items-center gap-2 has-[:disabled]:opacity-50', containerClass)"
    :class="cn('disabled:cursor-not-allowed', className)"
    @complete="emit('complete', $event)"
    v-bind="$attrs"
  >
    <slot />
  </OTPInput>
</template>
