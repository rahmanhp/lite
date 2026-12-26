<script setup lang="ts">
import { Reasoning } from "@/components/ui/reasoning";
</script>

<template>
  <Reasoning :status="isThinking ? 'thinking' : 'done'" :seconds="8">
    <p v-for="step in steps" :key="step.id">{{ step.text }}</p>
  </Reasoning>
</template>
