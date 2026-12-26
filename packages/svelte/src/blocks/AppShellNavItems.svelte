<script lang="ts">
  import { SidebarItem } from "@/components/ui/sidebar";
  import { content, ICONS } from "./app-shell";
</script>

{#each content.navItems as label, i (label)}
  {@const Icon = ICONS[i]}
  <SidebarItem href="#" active={label === content.current}>
    <Icon aria-hidden="true" />
    {label}
  </SidebarItem>
{/each}
