<script setup lang="ts">
import { ModelPicker } from "@/components/ui/model-picker";

const models = [
  { id: "pro", name: "Lite Pro", description: "Best for long and hard tasks" },
  { id: "fast", name: "Lite Fast", description: "Quick answers for everyday work" },
];
</script>

<template>
  <ModelPicker v-model="model" :models="models" />
</template>
