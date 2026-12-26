<script setup lang="ts">
import { ref } from "vue";
import { Plan } from "@/components/ui/plan";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack, useRun } from "./live-agents";
import RunButton from "./RunButton.vue";

/** `writing` plays the plan coming in. */

const { writing = false } = defineProps<{
  writing?: boolean;
}>();

const approved = ref(false);
const run = useRun(writing ? 1 : c.plan.steps.length, c.plan.steps.length, 900);
</script>

<template>
  <Stack v-if="!writing">
    <Plan
      :title="c.plan.title"
      :summary="c.plan.summary"
      :steps="[...c.plan.steps].slice(0, run.step)"
      :status="approved ? 'approved' : run.step < c.plan.steps.length ? 'writing' : 'ready'"
      :note="c.plan.note"
      @start="approved = true"
      @edit="undefined"
    />
  </Stack>
  <Stack v-else>
    <Plan
      :title="c.plan.title"
      :summary="c.plan.summary"
      :steps="[...c.plan.steps].slice(0, run.step)"
      :status="approved ? 'approved' : run.step < c.plan.steps.length ? 'writing' : 'ready'"
      :note="c.plan.note"
      @start="approved = true"
      @edit="undefined"
    />
    <RunButton
      :run="{
        ...run,
        start: () => {
          approved = false;
          run.start();
        },
      }"
    />
  </Stack>
</template>
