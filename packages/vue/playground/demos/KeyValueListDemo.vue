<script setup lang="ts">
import { KeyValueList } from "@/components/ui/key-value-list";
import { dataDemo as c } from "@/content/data-demo";

const { layout = "rows" } = defineProps<{
  layout?: "grid" | "stacked" | "rows";
}>();
</script>

<template>
  <div :class="layout === 'grid' ? 'w-full max-w-160' : 'w-full max-w-104'">
    <KeyValueList
      :layout="layout"
      :items="[...(layout === 'rows' ? c.facts.order : c.facts.server.slice(0, layout === 'stacked' ? 3 : 6))]"
    />
  </div>
</template>
