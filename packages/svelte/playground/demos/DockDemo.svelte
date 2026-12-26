<script lang="ts">
  import { DOCK_ICONS } from "./live-navigation";
  import { TrashStrokeIcon } from "@liteds/icons-svelte";
  import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { magnify }: { magnify?: number } = $props();

  let open = $state<string>(c.dock.items[0]);
</script>

<div class="flex min-h-28 max-w-full items-end">
  <Dock aria-label={c.dock.label} {magnify}>
    {#each c.dock.items as label, i (label)}
      {@const Icon = DOCK_ICONS[i]}
      <DockItem {label} active={open === label} badge={i === 1 ? c.dock.badge : undefined} onclick={() => (open = label)}>
        <Icon aria-hidden="true" />
      </DockItem>
    {/each}
    <DockSeparator class="max-sm:hidden" />
    <DockItem label={c.dock.trash} class="max-sm:hidden">
      <TrashStrokeIcon aria-hidden="true" />
    </DockItem>
  </Dock>
</div>
