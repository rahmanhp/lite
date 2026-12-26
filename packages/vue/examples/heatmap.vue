<script setup lang="ts">
import { Heatmap } from "@/components/ui/heatmap";
</script>

<template>
  <Heatmap
    title="Busy hours"
    :columns="['9', '10', '11']"
    :rows="[
      { label: 'Mon', values: [12, 24, 38] },
      { label: 'Tue', values: [14, 28, 42] },
    ]"
  />
</template>
