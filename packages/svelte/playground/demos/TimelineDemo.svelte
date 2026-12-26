<script lang="ts">
  import { Timeline, TimelineItem } from "@/components/ui/timeline";
  import { dataDemo as c } from "@/content/data-demo";
  import { COMPANY_ICONS } from "./view";

  let { company = false }: { company?: boolean } = $props();
</script>

{#if company}
  <Timeline layout="split" class="mx-auto max-w-120">
    {#each c.timeline.company as item, i (item.title)}
      <TimelineItem title={item.title} time={item.time} icon={COMPANY_ICONS[i]} tone={item.tone}>
        {item.text}
      </TimelineItem>
    {/each}
  </Timeline>
{:else}
  <Timeline class="mx-auto max-w-96">
    {#each c.timeline.order as item (item.title)}
      <TimelineItem title={item.title} time={item.time} state={item.state}>
        {item.text}
      </TimelineItem>
    {/each}
  </Timeline>
{/if}
