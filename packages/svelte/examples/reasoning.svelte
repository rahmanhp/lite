<script lang="ts">
  import { Reasoning } from "@/components/ui/reasoning";
</script>

<Reasoning status={isThinking ? "thinking" : "done"} seconds={8}>
  {#each steps as step (step.id)}
    <p>{step.text}</p>
  {/each}
</Reasoning>
