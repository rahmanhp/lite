<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { RenderNode } from "@/components/ui/render-node";
import { SearchInput } from "@/components/ui/search-input";
import SearchPageMarked from "./SearchPageMarked.vue";
import { content, ICONS, type Kind } from "./search-page";

/** A page for all results: they change while people type, the found word is marked, and chips say how many of each kind. */

const query = ref(content.start);
const kind = shallowRef<Kind | null>(null);
const word = computed(() => query.value.trim());
const found = computed(() =>
  content.results.filter((result) => `${result.title} ${result.path} ${result.text}`.toLowerCase().includes(word.value.toLowerCase())),
);
const shown = computed(() => (kind.value ? found.value.filter((result) => result.kind === kind.value) : found.value));

function onSearchInputUpdateModelValue(value: string) {
  query.value = value;
  kind.value = null;
}
</script>

<template>
  <div class="flex w-full max-w-180 flex-col gap-4">
    <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
    <SearchInput
      :aria-label="content.field"
      :placeholder="content.placeholder"
      :model-value="query"
      @update:model-value="onSearchInputUpdateModelValue"
    />
    <section v-if="word === ''" aria-labelledby="search-page-recent" class="flex flex-col gap-2">
      <h3 id="search-page-recent" class="text-caption font-medium text-fg-muted">{{ content.recent }}</h3>
      <div class="flex flex-wrap gap-2">
        <Button v-for="text in content.before" :key="text" size="sm" variant="secondary" @click="query = text">{{ text }}</Button>
      </div>
    </section>
    <div v-else-if="found.length === 0" class="flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
      <p role="status" class="text-small font-semibold">{{ content.none(word) }}</p>
      <p class="mb-3 text-small text-fg-muted">{{ content.noneText }}</p>
      <div class="flex flex-wrap gap-2">
        <Button v-for="text in content.before" :key="text" size="sm" variant="secondary" @click="query = text">{{ text }}</Button>
      </div>
    </div>
    <template v-else>
      <FilterChips :aria-label="content.filter">
        <FilterChip
          v-for="value in Object.keys(content.kinds) as Kind[]"
          :key="value"
          :count="found.filter((result) => result.kind === value).length"
          :disabled="found.filter((result) => result.kind === value).length === 0"
          :model-value="kind === value"
          @update:model-value="kind = $event ? value : null"
        >
          <template #icon><RenderNode :node="ICONS[value]" /></template>
          {{ content.kinds[value] }}
        </FilterChip>
      </FilterChips>
      <p role="status" class="text-caption text-fg-muted">{{ content.count(shown.length, word) }}</p>
      <ul class="divide-y divide-line rounded-lg border border-line bg-bg">
        <li v-for="result in shown" :key="result.title">
          <a href="#" class="flex gap-3 p-4 transition-colors hover:bg-surface focus-visible:-outline-offset-2">
            <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted [&_svg]:size-4">
              <RenderNode :node="ICONS[result.kind]" />
            </span>
            <span class="flex min-w-0 flex-col">
              <span class="text-small font-semibold">
                <SearchPageMarked :text="result.title" :query="word" />
              </span>
              <span class="text-caption text-fg-muted">{{ result.path }}</span>
              <span class="mt-1 text-small text-fg-muted">
                <SearchPageMarked :text="result.text" :query="word" />
              </span>
            </span>
          </a>
        </li>
      </ul>
    </template>
  </div>
</template>
