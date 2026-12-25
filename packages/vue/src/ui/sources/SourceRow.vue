<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import SourceIcon from "./SourceIcon.vue";
import type { Source } from "./sources";

const { source, index, newTab, showIndex } = defineProps<{
  source: Source;
  index: number;
  newTab: string;
  showIndex: boolean;
}>();

const address = computed(() => source.address ?? source.href?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""));
const external = computed(() => /^https?:/.test(source.href ?? ""));
const row = "flex items-center gap-3 rounded-md px-2 py-1.5";
</script>

<template>
  <div v-if="!source.href" :class="row">
    <SourceIcon :source="source" :index="index" class="size-6" />
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="truncate text-small font-medium text-fg">{{ source.title }}</span>
      <span v-if="address" class="truncate text-caption text-fg-muted">{{ address }}</span>
    </span>
    <span v-if="showIndex" aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{{ index + 1 }}</span>
  </div>
  <a
    v-else
    :href="source.href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener' : undefined"
    :class="cn(row, 'transition-colors hover:bg-muted')"
  >
    <SourceIcon :source="source" :index="index" class="size-6" />
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="truncate text-small font-medium text-fg">{{ source.title }}</span>
      <span v-if="address" class="truncate text-caption text-fg-muted">{{ address }}</span>
    </span>
    <span v-if="showIndex" aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{{ index + 1 }}</span>
    <span v-if="external" class="sr-only">, {{ newTab }}</span>
  </a>
</template>
