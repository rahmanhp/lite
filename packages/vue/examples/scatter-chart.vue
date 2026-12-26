<script setup lang="ts">
import { ScatterChart } from "@/components/ui/scatter-chart";
</script>

<template>
  <ScatterChart
    title="Price and rating"
    x-label="Price"
    y-label="Rating"
    :series="[
      {
        name: 'Headphones',
        points: [
          { x: 39, y: 3.4 },
          { x: 89, y: 4.1 },
        ],
      },
    ]"
  />
</template>
