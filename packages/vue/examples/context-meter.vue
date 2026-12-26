<script setup lang="ts">
import { ContextMeter } from "@/components/ui/context-meter";
</script>

<template>
  <ContextMeter :used="170_000" :total="200_000" />
  <ContextMeter variant="bar" :used="64_000" :total="200_000" />
</template>
