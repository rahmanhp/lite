<script setup lang="ts">
import { MagnifyingStrokeIcon, PencilStrokeIcon } from "@liteds/icons-vue";
import { ref } from "vue";
import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";
import { agentDemo as c } from "@/content/agent-demo";

const { waiting = false } = defineProps<{
  waiting?: boolean;
}>();

const stopped = ref(false);
const { research, writer } = c.agents;
</script>

<template>
  <AgentCard v-if="waiting" class="max-w-100" :name="writer.name" :role="writer.role" status="waiting" :activity="writer.activity">
    <template #icon><PencilStrokeIcon /></template>
    <template #actions>
      <Button size="sm">{{ c.agents.answer }}</Button>
    </template>
  </AgentCard>
  <AgentCard
    v-else
    class="max-w-100"
    :name="research.name"
    :role="research.role"
    :status="stopped ? 'skipped' : 'running'"
    :activity="research.activity"
    :tools="[...research.tools]"
    :facts="[...research.facts]"
  >
    <template #icon><MagnifyingStrokeIcon /></template>
    <template #actions>
      <Button size="sm" variant="secondary" @click="stopped = !stopped">{{ stopped ? c.run : c.agents.stop }}</Button>
    </template>
  </AgentCard>
</template>
