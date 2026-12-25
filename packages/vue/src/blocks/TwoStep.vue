<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

/** Example content: replace it with your own. */
const content = {
  title: "Check your email",
  lead: "Enter the 6-digit code we sent to you@example.com.",
  label: "Verification code",
  submit: "Verify",
  resend: "Resend code in 0:42",
} as const;

/** A six-digit code sent by email, with the time left before it can be sent again. */
</script>

<template>
  <Card class="w-full max-w-100 gap-5 p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <InputOTP :maxlength="6" default-value="4815" :aria-label="content.label">
      <InputOTPGroup>
        <InputOTPSlot v-for="index in [0, 1, 2, 3, 4, 5]" :key="index" :index="index" />
      </InputOTPGroup>
    </InputOTP>
    <Button class="w-full">{{ content.submit }}</Button>
    <p class="text-small text-fg-muted">{{ content.resend }}</p>
  </Card>
</template>
