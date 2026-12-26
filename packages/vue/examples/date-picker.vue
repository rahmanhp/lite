<script setup lang="ts">
import { DatePicker } from "@/components/ui/date-picker";
</script>

<template>
  <DatePicker aria-label="Due date" placeholder="Pick a date" />
  <DatePicker mode="range" aria-label="Trip dates" placeholder="Pick dates" />
</template>
