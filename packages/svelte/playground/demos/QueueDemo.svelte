<script lang="ts">
  import Stack from "./Stack.svelte";
  import { Button } from "@/components/ui/button";
  import { Queue, type QueueItem } from "@/components/ui/queue";
  import { agentDemo as c } from "@/content/agent-demo";

  let items = $state.raw<QueueItem[]>([...c.queue]);
  const remove = (item: QueueItem) => (items = items.filter((other) => other.id !== item.id));
</script>

<Stack>
  <Queue bind:items onSendNow={remove} onEdit={remove} />
  {#if items.length === 0}
    <Button size="sm" variant="secondary" onclick={() => (items = [...c.queue])}>
      {c.reset}
    </Button>
  {/if}
</Stack>
