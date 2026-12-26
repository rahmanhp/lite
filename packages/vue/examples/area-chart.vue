<script setup lang="ts">
import { AreaChart } from "@/components/ui/area-chart";
</script>

<template>
  <AreaChart
    title="Visitors"
    :series="['This year', 'Last year']"
    :data="[
      { label: 'Jan', values: [4200, 3100] },
      { label: 'Feb', values: [5100, 3600] },
    ]"
  />
</template>
