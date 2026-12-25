<script setup lang="ts">
import { ArrowUpStrokeIcon, CancelStrokeIcon, PencilStrokeIcon } from "@liteds/icons-vue";
import { Reorder, useDragControls } from "motion-v";
import { ref } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { RenderNode } from "../render-node";
import { LABELS, type QueueItem, SPRING } from "./queue";

const {
  item,
  labels: l,
  hint,
  onRemove,
  onSendNow,
  onEdit,
} = defineProps<{
  item: QueueItem;
  labels: typeof LABELS;
  hint: string;
  onRemove: () => void;
  onSendNow?: () => void;
  onEdit?: () => void;
}>();
const emit = defineEmits<{
  move: [by: -1 | 1];
}>();

const controls = useDragControls();
const dragging = ref(false);

function onButtonKeydown(event: KeyboardEvent) {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  event.preventDefault();
  emit("move", event.key === "ArrowUp" ? -1 : 1);
}
</script>

<template>
  <Reorder.Item
    :value="item"
    :drag-listener="false"
    :drag-controls="controls"
    @drag-start="dragging = true"
    @drag-end="dragging = false"
    :initial="{ opacity: 0, y: 8 }"
    :animate="{ opacity: 1, y: 0 }"
    :exit="{ opacity: 0, x: 16 }"
    :transition="SPRING"
    :data-queue-item="item.id"
    :class="
      cn(
        'relative flex items-center gap-2 rounded-md bg-bg py-1 pr-1 pl-1 transition-shadow',
        dragging ? 'z-10 shadow-lg ring-1 ring-line' : 'hover:bg-surface',
      )
    "
  >
    <button
      type="button"
      data-action="move"
      :aria-label="l.move(item.text)"
      :aria-describedby="hint"
      @pointerdown="controls.start($event)"
      @keydown="onButtonKeydown"
      :class="
        cn(
          'flex size-8 shrink-0 touch-none items-center justify-center rounded-md text-fg-muted transition-colors hover:text-fg',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
        )
      "
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" class="size-4">
        <template v-for="y in [4, 8, 12]" :key="y">
          <circle v-for="x in [6, 10]" :key="x" :cx="x" :cy="y" r="1"></circle>
        </template>
      </svg>
    </button>
    <span class="flex min-w-0 flex-1 flex-col">
      <span :title="item.text" class="line-clamp-2 text-small text-fg">{{ item.text }}</span>
      <span v-if="item.details" class="truncate text-caption text-fg-muted">
        <RenderNode :node="item.details" />
      </span>
    </span>
    <span class="flex shrink-0 items-center text-fg-muted">
      <IconButton v-if="onSendNow" size="sm" :aria-label="l.send(item.text)" @click="onSendNow">
        <ArrowUpStrokeIcon />
      </IconButton>
      <IconButton v-if="onEdit" size="sm" :aria-label="l.edit(item.text)" @click="onEdit">
        <PencilStrokeIcon />
      </IconButton>
      <IconButton size="sm" data-action="remove" :aria-label="l.remove(item.text)" @click="onRemove">
        <CancelStrokeIcon />
      </IconButton>
    </span>
  </Reorder.Item>
</template>
