<script lang="ts">
  import { TAB_ICONS } from "./live-navigation";
  import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let open = $state<string>(c.tabs.items[0]);
</script>

<div class="flex h-96 w-full max-w-80 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left shadow-sm">
  <div class="flex flex-1 flex-col gap-3 p-5">
    <p class="text-h4 text-fg">{open === c.tabs.items[0] ? c.tabs.title : open}</p>
    {#if open === c.tabs.items[0]}
      <p class="text-small text-fg-muted">{c.tabs.text}</p>
    {/if}
    <span aria-hidden="true" class="h-24 rounded-lg bg-muted"></span>
    <span aria-hidden="true" class="h-12 rounded-lg bg-muted"></span>
  </div>
  <BottomTabBar aria-label={c.tabs.label}>
    {#each c.tabs.items as label, i (label)}
      {@const [Icon, ActiveIcon] = TAB_ICONS[i]}
      <BottomTabBarItem
        {label}
        active={open === label}
        badge={i === 2 ? c.tabs.badge : undefined}
        badgeLabel={c.tabs.badgeLabel}
        onclick={() => (open = label)}
      >
        {#snippet icon()}
          <Icon />
        {/snippet}
        {#snippet activeIcon()}
          <ActiveIcon />
        {/snippet}
      </BottomTabBarItem>
    {/each}
  </BottomTabBar>
</div>
