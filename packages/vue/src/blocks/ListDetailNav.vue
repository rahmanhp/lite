<script setup lang="ts">
import { SidebarItem } from "@/components/ui/sidebar";
import { content, ICONS } from "./list-detail";
</script>

<template>
  <SidebarItem v-for="(label, i) in content.navItems" :key="label" href="#" :active="i === 1">
    <component :is="ICONS[i]" aria-hidden="true" />
    <span class="group-data-[collapsed]/sidebar:sr-only">{{ label }}</span>
  </SidebarItem>
</template>
