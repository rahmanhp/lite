<script setup lang="ts">
import { PlaySolidIcon } from "@liteds/icons-vue";
import { Button } from "@/components/ui/button";
import { agentDemo as c } from "@/content/agent-demo";

const { run, again = false } = defineProps<{
  run: { running: boolean; start: () => void };
  again?: boolean;
}>();
</script>

<template>
  <Button size="sm" variant="secondary" :aria-disabled="run.running || undefined" @click="!run.running && run.start()">
    <PlaySolidIcon aria-hidden="true" />{{ again ? c.runAgain : c.run }}</Button
  >
</template>
