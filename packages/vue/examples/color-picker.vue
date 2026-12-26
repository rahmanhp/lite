<script setup lang="ts">
import { ColorPicker } from "@/components/ui/color-picker";
</script>

<template>
  <ColorPicker v-model="color" aria-label="Brand color" :presets="['#1955ff', '#00843b']" />
</template>
