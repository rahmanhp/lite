<script setup lang="ts">
import { Plan } from "@/components/ui/plan";
</script>

<template>
  <Plan
    title="Add a dark theme"
    :steps="[{ id: 'tokens', title: 'Add dark values to the color tokens', details: 'tokens/color.json' }]"
    @start="start"
    @edit="edit"
  />
</template>
