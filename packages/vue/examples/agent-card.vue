<script setup lang="ts">
import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";
</script>

<template>
  <AgentCard
    name="Researcher"
    role="Finds and compares sources"
    status="running"
    activity="Reading 6 of 14 pages"
    :tools="['Search', 'Browser']"
    :facts="[{ label: 'Time', value: '1m 12s' }]"
  >
    <template #actions><Button size="sm" variant="secondary">Stop</Button></template>
  </AgentCard>
</template>
