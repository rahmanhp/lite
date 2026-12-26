<script lang="ts">
  import { HomeSolidIcon, HomeStrokeIcon } from "@liteds/icons-svelte";
  import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
</script>

<BottomTabBar aria-label="Main" class="md:hidden">
  <BottomTabBarItem label="Home" active>
    {#snippet icon()}
      <HomeStrokeIcon />
    {/snippet}
    {#snippet activeIcon()}
      <HomeSolidIcon />
    {/snippet}
    {#snippet child({ props, children })}
      <a {...props} href="/">{@render children()}</a>
    {/snippet}
  </BottomTabBarItem>
</BottomTabBar>
