<script setup lang="ts">
import { SidebarItem } from "@/components/ui/sidebar";
import { content, ICONS } from "./app-shell";
</script>

<template>
  <SidebarItem v-for="(label, i) in content.navItems" :key="label" href="#" :active="label === content.current">
    <component :is="ICONS[i]" aria-hidden="true" />
    {{ label }}
  </SidebarItem>
</template>
