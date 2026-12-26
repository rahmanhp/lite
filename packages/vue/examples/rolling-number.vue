<script setup lang="ts">
import { RollingNumber } from "@/components/ui/rolling-number";
</script>

<template>
  <RollingNumber :value="total" :format="{ style: 'currency', currency: 'USD' }" />
</template>
