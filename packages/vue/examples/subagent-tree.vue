<script setup lang="ts">
import { SubagentTree } from "@/components/ui/subagent-tree";
</script>

<template>
  <SubagentTree
    v-model="open"
    :agents="[
      {
        id: 'lead',
        name: 'Lead',
        status: 'running',
        children: [{ id: 'research', name: 'Researcher', status: 'done', time: '1m 12s' }],
      },
    ]"
  />
</template>
