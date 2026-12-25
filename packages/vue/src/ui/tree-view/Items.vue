<script setup lang="ts">
import { ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import type { Tree, TreeViewItem } from "./tree-view";

/** One level of the tree; the levels inside it are drawn by this same file. */

const { items, level, tree } = defineProps<{
  items: readonly TreeViewItem[];
  level: number;
  tree: Tree;
}>();

const isOpen = (item: TreeViewItem) => Boolean(item.children) && tree.open.includes(item.id);
</script>

<template>
  <li v-for="(item, i) in items" :key="item.id" role="none" class="relative">
    <div
      role="treeitem"
      :data-tree-item="item.id"
      :aria-level="level"
      :aria-posinset="i + 1"
      :aria-setsize="items.length"
      :aria-expanded="item.children ? isOpen(item) : undefined"
      :aria-selected="tree.chosen === item.id"
      :aria-disabled="item.disabled || undefined"
      :tabindex="tree.stop === item.id ? 0 : -1"
      :style="{ paddingInlineStart: `${(level - 1) * 1.25 + 0.375}rem` }"
      :class="
        cn(
          'flex h-8 cursor-pointer items-center gap-1.5 rounded-sm pr-2 text-small text-fg transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2 pointer-coarse:h-11',
          'aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent',
          tree.chosen === item.id && 'bg-primary-subtle font-medium text-link hover:bg-primary-subtle',
        )
      "
      @focus="tree.focus(item.id)"
      @keydown="tree.keydown($event, item)"
      @click="tree.pick(item)"
    >
      <ChevronRightStrokeIcon
        aria-hidden="true"
        :class="
          cn(
            'size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-normal)',
            isOpen(item) && 'rotate-90',
            !item.children && 'invisible',
          )
        "
      />
      <span v-if="item.icon" aria-hidden="true" :class="cn('flex shrink-0 [&_svg]:size-4', tree.chosen !== item.id && 'text-fg-muted')">
        <RenderNode :node="typeof item.icon === 'function' ? item.icon(isOpen(item)) : item.icon" />
      </span>
      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
      <span v-if="item.detail" class="shrink-0 text-caption font-regular text-fg-muted"><RenderNode :node="item.detail" /></span>
    </div>
    <ul v-if="isOpen(item) && item.children" role="group" class="relative animate-fade-in">
      <!-- The line down from the parent, so the eye finds its level. -->
      <span
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 z-10 w-px bg-line"
        :style="{ insetInlineStart: `${(level - 1) * 1.25 + 0.8125}rem` }"
      ></span>
      <Items :items="item.children" :level="level + 1" :tree="tree" />
    </ul>
  </li>
</template>
