<script setup lang="ts">
import { ref } from "vue";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { navigationDemo as c } from "@/content/navigation-demo";
import { TAB_ICONS } from "./live-navigation";

const open = ref<string>(c.tabs.items[0]);
</script>

<template>
  <div class="flex h-96 w-full max-w-80 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left shadow-sm">
    <div class="flex flex-1 flex-col gap-3 p-5">
      <p class="text-h4 text-fg">{{ open === c.tabs.items[0] ? c.tabs.title : open }}</p>
      <p v-if="open === c.tabs.items[0]" class="text-small text-fg-muted">{{ c.tabs.text }}</p>
      <span aria-hidden="true" class="h-24 rounded-lg bg-muted"></span>
      <span aria-hidden="true" class="h-12 rounded-lg bg-muted"></span>
    </div>
    <BottomTabBar :aria-label="c.tabs.label">
      <BottomTabBarItem
        v-for="(label, i) in c.tabs.items"
        :key="label"
        :label="label"
        :active="open === label"
        :badge="i === 2 ? c.tabs.badge : undefined"
        :badge-label="c.tabs.badgeLabel"
        @click="open = label"
      >
        <template #icon><component :is="TAB_ICONS[i][0]" /></template>
        <template #activeIcon><component :is="TAB_ICONS[i][1]" /></template>
      </BottomTabBarItem>
    </BottomTabBar>
  </div>
</template>
