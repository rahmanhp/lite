<script setup lang="ts">
import { AnimatePresence, MotionConfig, Reorder } from "motion-v";
import { computed, type HTMLAttributes, ref, useId, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { LABELS, type QueueItem } from "./queue";
import Row from "./Row.vue";

/**
 * Messages people wrote while the assistant was busy, in the order they will be sent. Drag the handle, or use the arrow
 * keys on it, to change the order. Sits above Prompt Input and goes away when it is empty.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  title?: string;
  /** In the order they are sent. Renders nothing when it is empty. */
  items: QueueItem[];
  /** Called with the new order after a drag or an arrow key, and without the item after Remove. */
  "onUpdate:items"?: (items: QueueItem[]) => void;
  /** Shows Send now when set. It stops the current reply and sends this one. */
  onSendNow?: (item: QueueItem) => void;
  /** Shows Edit when set. Put the text back in Prompt Input. */
  onEdit?: (item: QueueItem) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, title, items, "onUpdate:items": onItemsChange, onSendNow, onEdit, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const root = useTemplateRef<HTMLElement>("root");
const hint = useId();
let focus: { id: string; action: string } | null = null;
const news = ref("");
// A moved row keeps the focus on its handle; after Remove it goes to the row that took the place.
watch(
  () => items,
  () => {
    if (!focus) return;
    const { id, action } = focus;
    focus = null;
    root.value?.querySelector<HTMLElement>(`[data-queue-item="${CSS.escape(id)}"] [data-action=${action}]`)?.focus();
  },
  { flush: "post" },
);
const move = (index: number, by: -1 | 1) => {
  const to = index + by;
  if (to < 0 || to >= items.length) return;
  const next = [...items];
  [next[index], next[to]] = [next[to]!, next[index]!];
  focus = { id: items[index]!.id, action: "move" };
  news.value = l.value.moved(to + 1, items.length);
  onItemsChange?.(next);
};
const remove = (index: number) => {
  const next = items.filter((_, i) => i !== index);
  const neighbor = next[Math.min(index, next.length - 1)];
  if (neighbor) focus = { id: neighbor.id, action: "remove" };
  onItemsChange?.(next);
};
</script>

<template>
  <section
    v-if="!(items.length === 0)"
    ref="root"
    data-slot="queue"
    :aria-label="title ?? l.title"
    :class="cn('w-full rounded-lg border border-line bg-bg p-1.5 text-left', className)"
  >
    <header class="flex items-center justify-between gap-3 px-2 pt-1 pb-1.5 text-caption">
      <span class="font-medium text-fg">{{ title ?? l.title }}</span>
      <span role="status" class="text-fg-muted">{{ l.count(items.length) }}</span>
    </header>
    <MotionConfig reduced-motion="user">
      <Reorder.Group axis="y" role="list" :values="items" @update:values="onItemsChange" class="flex flex-col">
        <AnimatePresence :initial="false" mode="popLayout">
          <Row
            v-for="(item, i) in items"
            :key="item.id"
            :item="item"
            :labels="l"
            :hint="hint"
            @move="move(i, $event)"
            @remove="remove(i)"
            :on-send-now="onSendNow ? () => onSendNow(item) : undefined"
            :on-edit="onEdit ? () => onEdit(item) : undefined"
          />
        </AnimatePresence>
      </Reorder.Group>
    </MotionConfig>
    <span :id="hint" hidden>{{ l.moveHint }}</span>
    <span role="status" class="sr-only">{{ news }}</span>
  </section>
</template>
