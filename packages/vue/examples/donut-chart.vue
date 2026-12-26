<script setup lang="ts">
import { DonutChart } from "@/components/ui/donut-chart";
</script>

<template>
  <DonutChart
    title="Traffic sources"
    center-label="Visits"
    :data="[
      { label: 'Search', value: 4820 },
      { label: 'Direct', value: 2640 },
    ]"
  />
</template>
