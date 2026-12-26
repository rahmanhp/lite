<script lang="ts">
  import { Step, Stepper } from "@/components/ui/stepper";
  import { s, STEP_KEYS } from "./navigation";

  let { orientation }: { orientation: "horizontal" | "vertical" } = $props();
</script>

<Stepper {orientation} aria-label={`${s.stepper.label} (${s.stepper.types[orientation]})`}>
  {#each STEP_KEYS as key, i (key)}
    <Step index={i + 1} status={i < 1 ? "done" : i === 1 ? "current" : "upcoming"} statusLabel={i < 1 ? s.stepper.completed : undefined}>
      {s.stepper.steps[key]}
    </Step>
  {/each}
</Stepper>
