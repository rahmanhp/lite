<script lang="ts">
  import Stage from "./Stage.svelte";
  import { DotPattern } from "@/components/ui/dot-pattern";

  let { shine = false }: { shine?: boolean } = $props();
</script>

<Stage>
  {#snippet background()}
    <DotPattern {shine} fade={shine ? "none" : "edges"} />
  {/snippet}
</Stage>
