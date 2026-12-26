<script setup lang="ts">
import { BoxPlot } from "@/components/ui/box-plot";
</script>

<template>
  <BoxPlot title="Delivery time" :data="[{ label: 'North', min: 1, q1: 2, median: 3, q3: 4, max: 6, outliers: [9] }]" />
</template>
