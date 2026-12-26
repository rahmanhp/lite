<script lang="ts">
  import { SQUARES } from "./live-effects";
  import Stage from "./Stage.svelte";
  import { GridPattern } from "@/components/ui/grid-pattern";

  let { dashed = false }: { dashed?: boolean } = $props();
</script>

{#snippet background()}
  <GridPattern dashed fade="bottom" />
{/snippet}

{#snippet background2()}
  <GridPattern squares={SQUARES} pulse />
{/snippet}

<Stage background={dashed ? background : background2} />
