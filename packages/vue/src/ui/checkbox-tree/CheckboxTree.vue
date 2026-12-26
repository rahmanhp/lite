<script setup lang="ts">
import { CheckStrokeIcon, ChevronRightStrokeIcon, MinusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { checkboxVariants } from "../checkbox";
import { useControlled } from "../input-utils";
import { free, leaves, type Row, type TreeItem } from "./checkbox-tree";

/**
 * Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows
 * a dash. One Tab stop: the arrow keys move, open and close, and Space checks.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  items: TreeItem[];
  /** Ids of the checked items at the ends of the branches. A branch follows from what is in it. */
  modelValue?: string[];
  defaultValue?: string[];
  /** Ids of the branches that start open. */
  defaultExpanded?: string[];
  name?: string;
}
const { class: className, items, modelValue: valueProp, defaultValue = [], defaultExpanded = [], name } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [ids: string[]];
}>();

const id = useId();
const list = useTemplateRef<HTMLUListElement>("list");
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const expanded = shallowRef(defaultExpanded);
const focused = ref<string | undefined>(items[0]?.id);

const flatten = (branch: TreeItem[], level: number, parent: string | null): Row[] =>
  branch.flatMap((item, index) => [
    { item, level, parent, index, count: branch.length },
    ...(item.children?.length && expanded.value.includes(item.id) ? flatten(item.children, level + 1, item.id) : []),
  ]);
const rows = computed(() => flatten(items, 1, null));
// The row with the Tab stop can be inside a branch that was closed.
const stop = computed(() => (rows.value.some((row) => row.item.id === focused.value) ? focused.value : rows.value[0]?.item.id));

const stateOf = (item: TreeItem) => {
  const ids = leaves(item).map((leaf) => leaf.id);
  const on = ids.filter((leaf) => value.value.includes(leaf)).length;
  return on === 0 ? "unchecked" : on === ids.length ? "checked" : "indeterminate";
};
const toggle = (item: TreeItem) => {
  const ids = free(item);
  if (ids.length === 0) return;
  const on = ids.every((leaf) => value.value.includes(leaf));
  value.value = on
    ? value.value.filter((leaf) => !ids.includes(leaf))
    : [...value.value, ...ids.filter((leaf) => !value.value.includes(leaf))];
};
const setOpen = (item: TreeItem, open: boolean) =>
  (expanded.value = open
    ? [...expanded.value.filter((other) => other !== item.id), item.id]
    : expanded.value.filter((other) => other !== item.id));
const focus = (itemId: string | null | undefined) => {
  if (!itemId) return;
  focused.value = itemId;
  list.value?.querySelector<HTMLElement>(`[id="${CSS.escape(`${id}-${itemId}`)}"]`)?.focus();
};
const onKeyDown = (event: KeyboardEvent, at: number) => {
  const { item, parent } = rows.value[at]!;
  const open = Boolean(item.children?.length) && expanded.value.includes(item.id);
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === "ArrowDown") focus(rows.value[at + 1]?.item.id);
  else if (event.key === "ArrowUp") focus(rows.value[at - 1]?.item.id);
  else if (event.key === "Home") focus(rows.value[0]!.item.id);
  else if (event.key === "End") focus(rows.value[rows.value.length - 1]!.item.id);
  else if (event.key === "ArrowRight") {
    if (open) focus(rows.value[at + 1]?.item.id);
    else if (item.children?.length) setOpen(item, true);
  } else if (event.key === "ArrowLeft") {
    if (open) setOpen(item, false);
    else focus(parent);
  } else if (event.key === " " || event.key === "Enter") toggle(item);
  else if (/^\p{L}|\p{N}$/u.test(event.key) && event.key.length === 1) {
    // A letter goes to the next row that starts with it.
    const after = [...rows.value.slice(at + 1), ...rows.value.slice(0, at + 1)];
    focus(after.find((row) => row.item.label.toLowerCase().startsWith(event.key.toLowerCase()))?.item.id);
  } else return;
  event.preventDefault();
};
</script>

<template>
  <ul
    ref="list"
    role="tree"
    data-slot="checkbox-tree"
    :class="cn('flex w-full flex-col gap-0.5 text-small text-fg', className)"
    v-bind="$attrs"
  >
    <!-- A tree of checkboxes says what is on with aria-checked; aria-selected next to it would say it twice. eslint-disable-next-line jsx-a11y/role-has-required-aria-props -->
    <li
      v-for="({ item, level, index, count }, at) in rows"
      :key="item.id"
      :id="`${id}-${item.id}`"
      role="treeitem"
      :tabindex="item.id === stop ? 0 : -1"
      :aria-level="level"
      :aria-posinset="index + 1"
      :aria-setsize="count"
      :aria-expanded="Boolean(item.children?.length) ? Boolean(item.children?.length) && expanded.includes(item.id) : undefined"
      :aria-checked="stateOf(item) === 'indeterminate' ? 'mixed' : stateOf(item) === 'checked'"
      :aria-disabled="item.disabled || undefined"
      @focusin="focused = item.id"
      @keydown="onKeyDown($event, at)"
      @click="toggle(item)"
      :style="{ paddingLeft: `${(level - 1) * 1.5}rem` }"
      :class="
        cn(
          'flex min-h-8 items-center gap-2 rounded-md pr-2 transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2',
          item.disabled ? 'cursor-not-allowed text-fg-subtle' : 'cursor-pointer',
          level > 1 && 'animate-fade-in',
        )
      "
    >
      <span
        v-if="Boolean(item.children?.length)"
        aria-hidden="true"
        @click="
          (event) => {
            event.stopPropagation();
            setOpen(item, !(Boolean(item.children?.length) && expanded.includes(item.id)));
          }
        "
        class="-mr-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:text-fg"
      >
        <ChevronRightStrokeIcon
          :class="
            cn(
              'size-4 transition-transform duration-(--duration-slow)',
              Boolean(item.children?.length) && expanded.includes(item.id) && 'rotate-90',
            )
          "
        />
      </span>
      <span v-else class="-mr-1 w-6 shrink-0"></span>
      <span
        aria-hidden="true"
        :data-state="stateOf(item)"
        :class="cn(checkboxVariants({ size: 'md' }), 'cursor-[inherit]', item.disabled && 'opacity-50')"
      >
        <CheckStrokeIcon v-if="stateOf(item) === 'checked'" class="animate-spring-in" />
        <MinusStrokeIcon v-if="stateOf(item) === 'indeterminate'" />
      </span>
      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
      <span v-if="item.detail" class="shrink-0 text-caption text-fg-muted">{{ item.detail }}</span>
    </li>
  </ul>
  <template v-if="name"><input v-for="leaf in value" :key="leaf" type="hidden" :name="name" :value="leaf" /></template>
</template>
