<script setup lang="ts">
import { computed } from "vue";

/** The text with the found words marked. */

const { text, query } = defineProps<{
  text: string;
  query: string;
}>();

const at = computed(() => text.toLowerCase().indexOf(query.toLowerCase()));
</script>

<template>
  <template v-if="!query || at < 0">{{ text }}</template
  ><template v-else
    >{{ text.slice(0, at) }}<mark class="rounded-xs bg-primary-subtle text-link">{{ text.slice(at, at + query.length) }}</mark>
    <SearchPageMarked :text="text.slice(at + query.length)" :query="query" />
  </template>
</template>
