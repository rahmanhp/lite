<script setup lang="ts">
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
</script>

<template>
  <SwipeToConfirm label="Swipe to pay $24.00" @confirm="pay(order)" />
</template>
