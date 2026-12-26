<script setup lang="ts">
import { Step, Stepper } from "@/components/ui/stepper";
</script>

<template>
  <Stepper aria-label="Checkout steps">
    <Step :index="1" status="done" status-label="completed">Account</Step>
    <Step :index="2" status="current">Shipping</Step>
    <Step :index="3" status="upcoming">Payment</Step>
  </Stepper>
</template>
