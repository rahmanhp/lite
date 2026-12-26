<script lang="ts">
  import { PHONE, STEP_ICONS, useRun, watchPhone } from "./live-agents";
  import RunButton from "./RunButton.svelte";
  import Stack from "./Stack.svelte";
  import { WorkflowCanvas, type WorkflowStep } from "@/components/ui/workflow-canvas";
  import { agentDemo as c } from "@/content/agent-demo";

  let { down: always = false }: { down?: boolean } = $props();

  let phone = $state(false);
  $effect(() => {
    phone = window.matchMedia(PHONE).matches;
    return watchPhone(() => (phone = window.matchMedia(PHONE).matches));
  });
  const down = $derived(always || phone);
  const { steps, links } = c.workflow;
  let chosen = $state<string>();
  const run = useRun(2, 4, 1600);
  // Column by column: the form, sorting, then the answer and the ticket together, then the email.
  const column = [0, 1, 2, 2, 3];
  const list = $derived(
    steps.map(
      (step, i): WorkflowStep => ({
        ...step,
        icon: STEP_ICONS[step.icon],
        status: column[i] < run.step ? "done" : column[i] === run.step ? "running" : "pending",
      }),
    ),
  );
</script>

<Stack class="max-w-none">
  {#key down ? "down" : "right"}
    <WorkflowCanvas
      bind:value={chosen}
      class={down ? "h-120" : "h-90"}
      steps={list}
      links={[...links]}
      direction={down ? "down" : "right"}
      onStepMove={down ? undefined : () => undefined}
    />
  {/key}
  <RunButton {run} again />
</Stack>
