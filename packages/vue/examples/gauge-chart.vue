<script setup lang="ts">
import { GaugeChart } from "@/components/ui/gauge-chart";
</script>

<template>
  <GaugeChart
    title="Page speed"
    :value="84"
    :zones="[
      { to: 50, tone: 'danger', label: 'Slow' },
      { to: 80, tone: 'warning', label: 'Fair' },
      { to: 100, tone: 'success', label: 'Good' },
    ]"
  />
</template>
