<script setup lang="ts">
import { CaretRightStrokeIcon } from "@liteds/icons-vue";
import { computed, ref } from "vue";
import { cn } from "@/lib/cn";
import { fill } from "../input-utils";
import { isBranch, type Labels } from "./json-viewer";
import Leaf from "./Leaf.vue";

const {
  name,
  value,
  level,
  open: openTo,
  pageSize,
  l,
} = defineProps<{
  name?: string;
  value: unknown;
  level: number;
  open: number;
  pageSize: number;
  l: Labels;
}>();

const open = ref(level < openTo);
const shown = ref(pageSize);
const list = computed(() => Array.isArray(value));
const entries = computed<[string, unknown][]>(() =>
  Array.isArray(value) ? value.map((item, i) => [String(i), item]) : isBranch(value) ? Object.entries(value) : [],
);
const count = computed(() => entries.value.length);
const size = computed(() =>
  fill(list.value ? (count.value === 1 ? l.oneItem : l.items) : count.value === 1 ? l.oneKey : l.keys, { count: count.value }),
);
const startEnd = computed(() => (list.value ? "[]" : "{}"));
</script>

<template>
  <li v-if="!isBranch(value)" class="py-px pl-5 whitespace-pre">
    <template v-if="name !== undefined">
      <span class="text-fg">{{ name }}</span>
      <span class="text-fg-muted">: </span>
    </template>
    <Leaf :value="value" />
  </li>
  <li v-else-if="count === 0" class="py-px pl-5 whitespace-pre">
    <template v-if="name !== undefined">
      <span class="text-fg">{{ name }}</span>
      <span class="text-fg-muted">: </span>
    </template>
    <span class="text-fg-muted">{{ startEnd[0] }}{{ startEnd[1] }}</span>
  </li>
  <li v-else>
    <button
      type="button"
      :aria-expanded="open"
      @click="open = !open"
      class="flex cursor-pointer items-center rounded-sm py-px pr-1.5 whitespace-pre transition-colors hover:bg-muted"
    >
      <span class="flex w-5 shrink-0 justify-center">
        <CaretRightStrokeIcon aria-hidden="true" :class="cn('size-3 text-fg-muted transition-transform', open && 'rotate-90')" />
      </span>
      <span>
        <template v-if="name !== undefined">
          <span class="text-fg">{{ name }}</span>
          <span class="text-fg-muted">: </span>
        </template>
        <span class="text-fg-muted"
          >{{ startEnd[0] }}<template v-if="!open">{{ `…${startEnd[1]}` }}</template>
          <span class="text-caption">{{ size }}</span>
        </span>
      </span>
    </button>
    <template v-if="open">
      <ul role="list" class="ml-2.5 border-l border-line pl-2">
        <Node
          v-for="[child, item] in entries.slice(0, shown)"
          :key="child"
          :name="child"
          :value="item"
          :level="level + 1"
          :open="openTo"
          :page-size="pageSize"
          :l="l"
        />
        <li v-if="count > shown" class="py-px pl-5">
          <button
            type="button"
            @click="shown = shown + pageSize"
            class="cursor-pointer rounded-sm font-sans text-caption font-medium text-link hover:underline"
          >
            {{ fill(l.more, { count: Math.min(pageSize, count - shown) }) }}
          </button>
        </li>
      </ul>
      <span aria-hidden="true" class="block pl-5 text-fg-muted">{{ startEnd[1] }}</span>
    </template>
  </li>
</template>
