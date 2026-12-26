<script setup lang="ts">
import { Treemap } from "@/components/ui/treemap";
</script>

<template>
  <Treemap
    title="Spending"
    :data="[
      { label: 'Salaries', value: 48000 },
      { label: 'Hosting', value: 21000 },
    ]"
  />
</template>
