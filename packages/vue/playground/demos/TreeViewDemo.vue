<script setup lang="ts">
import { TreeView } from "@/components/ui/tree-view";
import { navigationDemo as c } from "@/content/navigation-demo";
import { files } from "./live-navigation";

const { icons = true } = defineProps<{
  icons?: boolean;
}>();
</script>

<template>
  <div class="w-full max-w-80 rounded-lg border border-line bg-bg p-2">
    <TreeView
      v-if="icons"
      :aria-label="c.tree.label"
      :items="files"
      :default-expanded="c.tree.defaultExpanded"
      :default-value="c.tree.defaultValue"
    />
    <TreeView v-else :aria-label="c.sections.label" :items="c.sections.items" :default-expanded="['start']" default-value="install" />
  </div>
</template>
