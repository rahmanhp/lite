<script setup lang="ts">
import { CancelStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";

/** Example content: replace it with your own. */
const content = {
  search: "Search projects",
  query: "websit redesing",
  filters: ["Status: Done", "Owner: Ana"],
  remove: (filter: string) => `Remove filter ${filter}`,
  title: (query: string) => `No results for “${query}”`,
  text: "Check the spelling, or remove a filter to see more.",
  clear: "Clear filters",
  close: "Did you mean",
  matches: ["Website redesign", "Website copy", "Redesign notes"],
} as const;

/** What a search shows when nothing matches: the words, the filters in the way, and close matches to go on with. */

const query = ref<string>(content.query);
const filters = shallowRef<string[]>([...content.filters]);
</script>

<template>
  <div class="flex w-full max-w-140 flex-col gap-4">
    <div class="relative">
      <MagnifyingStrokeIcon aria-hidden="true" class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
      <Input v-model="query" type="search" :aria-label="content.search" class="pl-9" />
    </div>
    <ul v-if="filters.length > 0" class="flex flex-wrap gap-2">
      <li v-for="filter in filters" :key="filter">
        <button
          type="button"
          :aria-label="content.remove(filter)"
          @click="filters = filters.filter((other) => other !== filter)"
          class="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-caption transition-colors hover:bg-muted"
        >
          {{ filter }}
          <CancelStrokeIcon aria-hidden="true" class="size-3 text-fg-muted" />
        </button>
      </li>
    </ul>
    <EmptyState class="w-full">
      <EmptyStateIcon>
        <MagnifyingStrokeIcon />
      </EmptyStateIcon>
      <EmptyStateTitle class="wrap-anywhere">{{ content.title(query) }}</EmptyStateTitle>
      <EmptyStateDescription>{{ content.text }}</EmptyStateDescription>
      <Button v-if="filters.length > 0" variant="secondary" @click="filters = []">{{ content.clear }}</Button>
    </EmptyState>
    <section aria-labelledby="no-results-close" class="flex flex-col gap-1">
      <h3 id="no-results-close" class="px-3 text-caption font-medium text-fg-muted">{{ content.close }}</h3>
      <ul>
        <li v-for="match in content.matches" :key="match">
          <a href="#" class="block rounded-md px-3 py-2 text-small font-medium text-link transition-colors hover:bg-muted">{{ match }}</a>
        </li>
      </ul>
    </section>
  </div>
</template>
