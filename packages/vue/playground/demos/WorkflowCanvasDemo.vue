<script setup lang="ts">
import { computed, ref } from "vue";
import { WorkflowCanvas, type WorkflowStep } from "@/components/ui/workflow-canvas";
import { agentDemo as c } from "@/content/agent-demo";
import { PHONE, Stack, STEP_ICONS, useRun, watchPhone } from "./live-agents";
import { useExternal } from "@/lib/external";
import RunButton from "./RunButton.vue";

const { down: always = false } = defineProps<{
  down?: boolean;
}>();

const phone = useExternal(watchPhone, () => window.matchMedia(PHONE).matches, false);
const down = computed(() => always || phone.value);
const { steps, links } = c.workflow;
const chosen = ref<string>();
const run = useRun(2, 4, 1600);
// Column by column: the form, sorting, then the answer and the ticket together, then the email.
const column = [0, 1, 2, 2, 3];
const list = computed(() =>
  steps.map(
    (step, i): WorkflowStep => ({
      ...step,
      icon: STEP_ICONS[step.icon],
      status: column[i] < run.value.step ? "done" : column[i] === run.value.step ? "running" : "pending",
    }),
  ),
);
</script>

<template>
  <Stack class="max-w-none">
    <WorkflowCanvas
      :key="down ? 'down' : 'right'"
      v-model="chosen"
      :class="down ? 'h-120' : 'h-90'"
      :steps="list"
      :links="[...links]"
      :direction="down ? 'down' : 'right'"
      :on-step-move="down ? undefined : () => undefined"
    />
    <RunButton :run="run" again />
  </Stack>
</template>
