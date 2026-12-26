<script setup lang="ts">
import { computed, type HTMLAttributes, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { useControlled } from "../input-utils";
import Items from "./Items.vue";
import type { Row, Tree, TreeViewItem } from "./tree-view";

/**
 * Folders in folders: a list that opens and closes at every level. One stop for Tab; the arrow keys walk through the
 * rows and open or close them, and typing a letter jumps to the next name that starts with it.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  /** Names the tree for screen readers. */
  ariaLabel?: string;
  class?: HTMLAttributes["class"];
  items: readonly TreeViewItem[];
  /** The id of the chosen item. */
  modelValue?: string;
  defaultValue?: string;
  /** The ids of the open items. */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
}
const { class: className, ariaLabel, items, modelValue: value, defaultValue = "", expanded, defaultExpanded = [] } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [id: string];
  "update:expanded": [ids: string[]];
}>();

const chosen = useControlled(
  () => value,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const open = useControlled<readonly string[]>(
  () => expanded,
  defaultExpanded,
  (ids) => emit("update:expanded", [...ids]),
);
const active = ref<string>();
const root = useTemplateRef<HTMLUListElement>("root");

const walk = (list: readonly TreeViewItem[], parent?: string): Row[] =>
  list.flatMap((item) => [{ item, parent }, ...(item.children && open.value.includes(item.id) ? walk(item.children, item.id) : [])]);
/** The rows on screen, from top to bottom. */
const rows = computed(() => walk(items));
const shown = (id?: string) => rows.value.some((row) => row.item.id === id);
const stop = computed(() => (shown(active.value) ? active.value : shown(chosen.value) ? chosen.value : rows.value[0]?.item.id));

const toggle = (id: string) => (open.value = open.value.includes(id) ? open.value.filter((one) => one !== id) : [...open.value, id]);
const pick = (item: TreeViewItem) => {
  if (item.disabled) return;
  chosen.value = item.id;
  if (item.children) toggle(item.id);
};
const go = (id?: string) => {
  if (!id) return;
  active.value = id;
  root.value?.querySelector<HTMLElement>(`[data-tree-item="${CSS.escape(id)}"]`)?.focus();
};

const onKeyDown = (event: KeyboardEvent, item: TreeViewItem) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const at = rows.value.findIndex((row) => row.item.id === item.id);
  const isOpen = open.value.includes(item.id);
  const keys: Record<string, () => void> = {
    ArrowDown: () => go(rows.value[at + 1]?.item.id),
    ArrowUp: () => go(rows.value[at - 1]?.item.id),
    Home: () => go(rows.value[0]?.item.id),
    End: () => go(rows.value[rows.value.length - 1]?.item.id),
    ArrowRight: () => item.children && (isOpen ? go(item.children[0]?.id) : toggle(item.id)),
    ArrowLeft: () => (item.children && isOpen ? toggle(item.id) : go(rows.value[at]!.parent)),
    Enter: () => pick(item),
    " ": () => pick(item),
  };
  if (keys[event.key]) {
    event.preventDefault();
    keys[event.key]!();
  } else if (event.key.length === 1) {
    const letter = event.key.toLowerCase();
    go([...rows.value.slice(at + 1), ...rows.value.slice(0, at)].find((row) => row.item.label.toLowerCase().startsWith(letter))?.item.id);
  }
};

const tree = computed<Tree>(() => ({
  open: open.value,
  chosen: chosen.value,
  stop: stop.value,
  focus: (id) => (active.value = id),
  keydown: onKeyDown,
  pick,
}));
</script>

<template>
  <ul ref="root" data-slot="tree-view" role="tree" :aria-label="ariaLabel" :class="cn('w-full text-left', className)">
    <Items :items="items" :level="1" :tree="tree" />
  </ul>
</template>
