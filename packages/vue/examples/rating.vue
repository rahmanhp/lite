<script setup lang="ts">
import { Rating } from "@/components/ui/rating";
</script>

<template>
  <Rating v-model="score" aria-label="How was your meal?" />
  <Rating read-only :model-value="4.3" size="sm" />
</template>
