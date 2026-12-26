<script lang="ts">
  import { PlaySolidIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { agentDemo as c } from "@/content/agent-demo";

  let { run, again = false }: { run: { running: boolean; start: () => void }; again?: boolean } = $props();
</script>

<Button size="sm" variant="secondary" aria-disabled={run.running || undefined} onclick={() => !run.running && run.start()}>
  <PlaySolidIcon aria-hidden="true" />
  {again ? c.runAgain : c.run}
</Button>
