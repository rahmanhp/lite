<script setup lang="ts">
import { FolderStrokeIcon } from "@liteds/icons-vue";
import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
</script>

<template>
  <Sidebar aria-label="Main" :collapsed="collapsed">
    <SidebarItem href="/projects" active>
      <FolderStrokeIcon aria-hidden="true" />
      <SidebarLabel>Projects</SidebarLabel>
    </SidebarItem>
  </Sidebar>
</template>
