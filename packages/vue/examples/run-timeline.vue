<script setup lang="ts">
import { RunTimeline } from "@/components/ui/run-timeline";
</script>

<template>
  <RunTimeline
    :now="elapsed"
    :spans="[
      { id: 'plan', name: 'Plan the work', kind: 'model', start: 0, end: 2400 },
      { id: 'search', name: 'Search the web', kind: 'tool', start: 2700 },
    ]"
  />
</template>
