<script lang="ts">
  import { FolderStrokeIcon } from "@liteds/icons-svelte";
  import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
</script>

<Sidebar aria-label="Main" {collapsed}>
  <SidebarItem href="/projects" active>
    <FolderStrokeIcon aria-hidden="true" />
    <SidebarLabel>Projects</SidebarLabel>
  </SidebarItem>
</Sidebar>
