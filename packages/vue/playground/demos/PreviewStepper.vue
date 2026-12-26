<script setup lang="ts">
import { Step, Stepper } from "@/components/ui/stepper";
import { s, STEP_KEYS } from "./navigation";

const { orientation } = defineProps<{
  orientation: "horizontal" | "vertical";
}>();
</script>

<template>
  <Stepper :orientation="orientation" :aria-label="`${s.stepper.label} (${s.stepper.types[orientation]})`">
    <Step
      v-for="(key, i) in STEP_KEYS"
      :key="key"
      :index="i + 1"
      :status="i < 1 ? 'done' : i === 1 ? 'current' : 'upcoming'"
      :status-label="i < 1 ? s.stepper.completed : undefined"
    >
      {{ s.stepper.steps[key] }}
    </Step>
  </Stepper>
</template>
