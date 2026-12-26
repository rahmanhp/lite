<script setup lang="ts">
import { ConfettiButton, fireConfetti } from "@/components/ui/confetti";

async function checkout() {
  await pay(order);
  fireConfetti({ count: 120, spread: 90 });
}
</script>

<template>
  <ConfettiButton @click="finish">Finish the project</ConfettiButton>
</template>
