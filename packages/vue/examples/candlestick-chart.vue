<script setup lang="ts">
import { CandlestickChart } from "@/components/ui/candlestick-chart";
</script>

<template>
  <CandlestickChart
    title="Share price"
    :format="{ style: 'currency', currency: 'USD' }"
    :data="[{ label: '2 Jun', open: 42.1, high: 43.4, low: 41.6, close: 43 }]"
  />
</template>
