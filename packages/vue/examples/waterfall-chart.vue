<script setup lang="ts">
import { WaterfallChart } from "@/components/ui/waterfall-chart";
</script>

<template>
  <WaterfallChart
    title="Cash this quarter"
    :data="[
      { label: 'Start', value: 24000, total: true },
      { label: 'Sales', value: 18500 },
      { label: 'Pay', value: -11200 },
      { label: 'End', total: true },
    ]"
  />
</template>
