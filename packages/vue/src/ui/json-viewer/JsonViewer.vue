<script setup lang="ts">
import { computed, type HTMLAttributes, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { CopyAction } from "../key-value-list";
import { type Labels, LABELS } from "./json-viewer";
import Node from "./Node.vue";

/** Data as a tree that opens and closes, colored by kind, with a button that copies all of it. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  title?: string;
  class?: HTMLAttributes["class"];
  /** Anything `JSON.stringify` can write. */
  value: unknown;
  /** Levels that are open at the start. */
  defaultDepth?: number;
  /** Entries of a list or an object shown at first; a button shows more. */
  pageSize?: number;
  labels?: Partial<Labels>;
}
const { title, class: className, value, defaultDepth = 1, pageSize = 50, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
// "Open all" and "Close all" build the tree again with another depth.
const depth = shallowRef({ levels: defaultDepth, run: 0 });
const all = computed(() => depth.value.levels === Infinity);
</script>

<template>
  <div data-slot="json-viewer" :class="cn('w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)">
    <div class="flex h-10 items-center gap-1 border-b border-line bg-surface pr-2 pl-4">
      <span class="min-w-0 flex-1 truncate text-caption font-medium text-fg-muted">{{ title ?? l.json }}</span>
      <button
        type="button"
        @click="depth = { levels: all ? 1 : Infinity, run: depth.run + 1 }"
        class="h-6 shrink-0 cursor-pointer rounded-sm px-2 text-caption font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg"
      >
        {{ all ? l.collapse : l.expand }}
      </button>
      <CopyAction :text="JSON.stringify(value, null, 2) ?? ''" :label="l.copy" :done="l.copied" />
    </div>
    <div
      role="region"
      :aria-label="title ?? l.json"
      :tabindex="0"
      class="max-h-96 overflow-auto py-2 pr-4 pl-2 font-mono text-code -outline-offset-2"
    >
      <ul :key="depth.run" role="list" class="min-w-max">
        <Node :value="value" :level="0" :open="depth.levels" :page-size="pageSize" :l="l" />
      </ul>
    </div>
  </div>
</template>
