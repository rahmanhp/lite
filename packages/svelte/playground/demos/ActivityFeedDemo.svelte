<script lang="ts">
  import { ActivityFeed } from "@/components/ui/activity-feed";
  import { Button } from "@/components/ui/button";
  import { dataDemo as c } from "@/content/data-demo";
  import { KINDS } from "./people";

  let more = $state(0);
  const items = $derived([...Array.from({ length: more }, (_, i) => ({ ...c.activity.next, id: `new-${more - i}` })), ...c.activity.items]);
</script>

{#snippet action(item: any)}
  {item.action}
  {#if item.target}
    <strong>{item.target}</strong>
  {/if}
{/snippet}

<div class="flex w-full max-w-120 flex-col items-center gap-6">
  <Button variant="secondary" size="sm" onclick={() => (more = more + 1)}>
    {c.activity.add}
  </Button>
  <ActivityFeed
    items={items.map((item) => ({
      ...item,
      icon: KINDS[item.kind],
      action: [action, item] as const,
    }))}
  />
</div>
