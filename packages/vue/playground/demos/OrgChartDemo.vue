<script setup lang="ts">
import { OrgChart } from "@/components/ui/org-chart";
import { dataDemo as c } from "@/content/data-demo";

const { layout = "tree" } = defineProps<{
  layout?: "list" | "tree";
}>();
</script>

<template>
  <OrgChart
    :root="c.org.team"
    :layout="layout"
    :default-depth="layout === 'tree' ? 2 : 3"
    :class="layout === 'list' ? 'max-w-104' : undefined"
  />
</template>
