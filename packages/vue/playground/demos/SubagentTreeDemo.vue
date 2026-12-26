<script setup lang="ts">
import { ref } from "vue";
import { SubagentTree } from "@/components/ui/subagent-tree";
import { agentDemo as c } from "@/content/agent-demo";

const open = ref("research");
</script>

<template>
  <SubagentTree v-model="open" class="max-w-120" :agents="c.tree" />
</template>
