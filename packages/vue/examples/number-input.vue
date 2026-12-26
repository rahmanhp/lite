<script setup lang="ts">
import { NumberInput } from "@/components/ui/number-input";
</script>

<template>
  <NumberInput v-model="guests" aria-label="Guests" :min="1" :max="12" />
</template>
