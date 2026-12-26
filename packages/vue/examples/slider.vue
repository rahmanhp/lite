<script setup lang="ts">
import { Slider } from "@/components/ui/slider";
</script>

<template>
  <Slider :default-value="[20, 80]" :thumb-labels="['Minimum price', 'Maximum price']" />
</template>
