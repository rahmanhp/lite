<script setup lang="ts">
import { ImageCompare } from "@/components/ui/image-compare";
import { dataDemo as c } from "@/content/data-demo";
import Valley from "./Valley.vue";

const { plain = false } = defineProps<{
  plain?: boolean;
}>();
</script>

<template>
  <ImageCompare class="max-w-140" :tags="!plain" :default-position="plain ? 25 : 50">
    <template #before><Valley :label="c.compare.before" /></template>
    <template #after><Valley night :label="c.compare.after" /></template>
  </ImageCompare>
</template>
