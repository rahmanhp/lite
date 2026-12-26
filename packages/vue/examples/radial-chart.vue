<script setup lang="ts">
import { RadialChart } from "@/components/ui/radial-chart";
</script>

<template>
  <RadialChart
    title="Storage"
    :data="[
      { label: 'Photos', value: 82 },
      { label: 'Files', value: 56 },
    ]"
  />
</template>
