<script setup lang="ts" generic="Item extends SortableItem">
import { type DragEndEvent, DragDropProvider, type DragOverEvent, type DragStartEvent } from "@dnd-kit/vue";
import { ArrowDownStrokeIcon, ArrowUpStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { keepFocus } from "@/lib/focus";
import { arrayMove, defaultSensors, dragPlugins, upAndDown } from "../drag-utils";
import { IconButton } from "../icon-button";
import { fill, useControlled } from "../input-utils";
import { RenderNode } from "../render-node";
import { LABELS, type SortableItem } from "./sortable-list";
import SortableRow from "./SortableRow.vue";

/** A list people put in their own order: drag a row by its handle, use the keyboard, or press the arrows. */

defineOptions({ inheritAttrs: false });
const {
  class: className,
  items: itemsProp,
  defaultItems = [],
  moveButtons = true,
  labels,
} = defineProps<
  {
    class?: HTMLAttributes["class"];
    items?: Item[];
    defaultItems?: Item[];
    /** Up and down buttons, for people who can't drag. Turn them off only when there is another way to set the order. */
    moveButtons?: boolean;
    labels?: Partial<typeof LABELS>;
  } & /* @vue-ignore */ HTMLAttributes
>();
const emit = defineEmits<{
  "update:items": [items: Item[]];
}>();

defineSlots<{
  /** The content of a row, in place of the icon, label and detail. */
  item?: (props: { item: Item; index: number }) => unknown;
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const items = useControlled(
  () => itemsProp,
  defaultItems,
  (next) => emit("update:items", next),
);
/** The order while a row is held; the parent hears about it at the drop. */
const draft = shallowRef<Item[] | null>(null);
const shown = computed(() => draft.value ?? items.value);
const said = ref("");
const at = (id: unknown) => shown.value.findIndex((item) => item.id === id);
const say = (text: string, id: unknown) =>
  fill(text, { name: shown.value[at(id)]?.label ?? "", position: at(id) + 1, total: shown.value.length });

const move = (from: number, to: number) => {
  if (to < 0 || to >= items.value.length) return;
  const { label } = items.value[from]!;
  keepFocus();
  items.value = arrayMove(items.value, from, to);
  said.value = fill(l.value.moved, { name: label, position: to + 1, total: items.value.length });
};

const onDragStart = ({ operation: { source } }: DragStartEvent) => {
  draft.value = items.value;
  said.value = say(l.value.picked, source?.id);
};
const onDragOver = (event: DragOverEvent) => {
  // The rows follow `draft`; without this, dnd-kit would move the elements itself.
  event.preventDefault();
  const { source, target } = event.operation;
  if (!source || !target || source.id === target.id || at(target.id) < 0) return;
  keepFocus();
  draft.value = arrayMove(shown.value, at(source.id), at(target.id));
  said.value = say(l.value.moved, source.id);
};
const onDragEnd = ({ operation: { source }, canceled }: DragEndEvent) => {
  const next = draft.value;
  if (canceled) draft.value = null;
  said.value = say(canceled ? l.value.cancelled : l.value.dropped, source?.id);
  if (!canceled && next?.some((item, i) => item.id !== items.value[i]?.id)) items.value = next;
  draft.value = null;
};
</script>

<template>
  <DragDropProvider
    :sensors="defaultSensors"
    :plugins="dragPlugins(l.help)"
    :modifiers="upAndDown"
    @drag-start="onDragStart"
    @drag-over="onDragOver"
    @drag-end="onDragEnd"
  >
    <ol data-slot="sortable-list" role="list" :class="cn('flex w-full flex-col gap-2 text-left', className)" v-bind="$attrs">
      <SortableRow v-for="(item, index) in shown" :key="item.id" :item="item" :index="index" :name="fill(l.drag, { name: item.label })">
        <div v-if="$slots.item" class="min-w-0 flex-1">
          <slot name="item" :item="item" :index="index" />
        </div>
        <template v-else>
          <span v-if="item.icon" class="flex shrink-0 text-fg-muted [&_svg]:size-4.5">
            <RenderNode :node="item.icon" />
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-small font-medium text-fg">{{ item.label }}</span>
            <span v-if="item.detail" class="truncate text-caption text-fg-muted">{{ item.detail }}</span>
          </span>
        </template>
        <span v-if="moveButtons" class="flex shrink-0">
          <IconButton
            size="sm"
            :aria-label="fill(l.up, { name: item.label })"
            :aria-disabled="index === 0 || item.disabled"
            @click="!item.disabled && move(index, index - 1)"
            class="text-fg-muted"
          >
            <ArrowUpStrokeIcon aria-hidden="true" />
          </IconButton>
          <IconButton
            size="sm"
            :aria-label="fill(l.down, { name: item.label })"
            :aria-disabled="index === shown.length - 1 || item.disabled"
            @click="!item.disabled && move(index, index + 1)"
            class="text-fg-muted"
          >
            <ArrowDownStrokeIcon aria-hidden="true" />
          </IconButton>
        </span>
      </SortableRow>
    </ol>
    <span role="status" class="sr-only">{{ said }}</span>
  </DragDropProvider>
</template>
