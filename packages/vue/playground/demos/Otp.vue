<script setup lang="ts">
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { s } from "./inputs";

const { id, value, invalid } = defineProps<{
  id: string;
  value: string;
  invalid?: boolean;
}>();
</script>

<template>
  <InputOTP :id="id" :maxlength="6" :default-value="value" :aria-label="s.inputOtp.label" :aria-invalid="invalid || undefined">
    <InputOTPGroup>
      <InputOTPSlot v-for="i in [0, 1, 2]" :key="i" :index="i" />
    </InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup>
      <InputOTPSlot v-for="i in [3, 4, 5]" :key="i" :index="i" />
    </InputOTPGroup>
  </InputOTP>
</template>
