<script lang="ts">
  import { SidebarItem } from "@/components/ui/sidebar";
  import { content, ICONS } from "./list-detail";
</script>

{#each content.navItems as label, i (label)}
  {@const Icon = ICONS[i]}
  <SidebarItem href="#" active={i === 1}>
    <Icon aria-hidden="true" />
    <span class="group-data-[collapsed]/sidebar:sr-only">{label}</span>
  </SidebarItem>
{/each}
