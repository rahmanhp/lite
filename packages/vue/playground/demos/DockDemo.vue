<script setup lang="ts">
import { TrashStrokeIcon } from "@liteds/icons-vue";
import { ref } from "vue";
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";
import { navigationDemo as c } from "@/content/navigation-demo";
import { DOCK_ICONS } from "./live-navigation";

const { magnify } = defineProps<{
  magnify?: number;
}>();

const open = ref<string>(c.dock.items[0]);
</script>

<template>
  <div class="flex min-h-28 max-w-full items-end">
    <Dock :aria-label="c.dock.label" :magnify="magnify">
      <DockItem
        v-for="(label, i) in c.dock.items"
        :key="label"
        :label="label"
        :active="open === label"
        :badge="i === 1 ? c.dock.badge : undefined"
        @click="open = label"
      >
        <component :is="DOCK_ICONS[i]" aria-hidden="true" />
      </DockItem>
      <DockSeparator class="max-sm:hidden" />
      <DockItem :label="c.dock.trash" class="max-sm:hidden">
        <TrashStrokeIcon aria-hidden="true" />
      </DockItem>
    </Dock>
  </div>
</template>
