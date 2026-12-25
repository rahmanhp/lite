<script setup lang="ts">
import { BellStrokeIcon, CheckStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import { LABELS, type NotificationEntry } from "./notification-center";

/** The list itself, for a page or a panel of your own. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onSelect"> {
  class?: HTMLAttributes["class"];
  items: readonly NotificationEntry[];
  /** Called when people open one. Mark it as read here. */
  onSelect?: (id: string) => void;
  onMarkAllRead?: () => void;
  /** A link or a button at the bottom, such as "See all". */
  footer?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, onSelect, onMarkAllRead, footer, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const filter = ref("all");
const count = computed(() => items.filter((item) => item.unread).length);
const shown = computed(() => (filter.value === "all" ? items : items.filter((item) => item.unread)));
</script>

<template>
  <div data-slot="notification-list" :class="cn('flex min-h-0 w-full flex-col text-left', className)">
    <div class="flex flex-col gap-3 border-b border-line p-4">
      <div class="flex min-h-8 items-center justify-between gap-2">
        <p class="text-body font-medium text-fg">{{ l.title }}</p>
        <button
          v-if="onMarkAllRead && count > 0"
          type="button"
          @click="onMarkAllRead"
          class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-caption font-medium text-link transition-colors hover:bg-muted"
        >
          <CheckStrokeIcon aria-hidden="true" class="size-3.5" />
          {{ l.markAll }}
        </button>
      </div>
      <ToggleGroup
        type="single"
        size="sm"
        :aria-label="l.filter"
        :model-value="filter"
        @update:model-value="$event && (filter = $event)"
        class="flex w-full"
      >
        <ToggleGroupItem value="all" class="flex-1">{{ l.all }}</ToggleGroupItem>
        <ToggleGroupItem value="unread" class="flex-1">
          {{ l.onlyUnread }}
          <span v-if="count > 0" class="text-caption text-fg-muted tabular-nums">{{ count }}</span>
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
    <div v-if="shown.length === 0" class="flex flex-col items-center gap-1 px-6 py-10 text-center">
      <span aria-hidden="true" class="mb-2 flex size-10 items-center justify-center rounded-full bg-muted text-fg-muted">
        <CheckStrokeIcon v-if="items.length > 0" class="size-5" />
        <BellStrokeIcon v-else class="size-5" />
      </span>
      <p class="text-small font-medium text-fg">{{ items.length > 0 ? l.caughtUp : l.empty }}</p>
      <p class="text-caption text-fg-muted">{{ items.length > 0 ? l.caughtUpText : l.emptyText }}</p>
    </div>
    <ul v-else class="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
      <li
        v-for="item in shown"
        :key="item.id"
        class="relative flex gap-3 px-4 py-3 transition-colors has-[[data-notification]:hover]:bg-surface"
      >
        <span v-if="item.media" aria-hidden="true" class="shrink-0">
          <RenderNode :node="item.media" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col items-start gap-2">
          <!-- The whole row is the target; buttons in `actions` lie above it. -->
          <button
            v-if="onSelect"
            type="button"
            data-notification=""
            @click="onSelect(item.id)"
            class="flex w-full cursor-pointer flex-col gap-0.5 text-left outline-none after:absolute after:inset-0 focus-visible:after:rounded-sm focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
          >
            <span class="text-small text-fg">
              <span v-if="item.unread" class="sr-only">{{ l.isUnread }}:</span>
              <span :class="cn(item.unread && 'font-medium')">
                <RenderNode :node="item.title" />
              </span>
            </span>
            <span v-if="item.description" class="line-clamp-2 text-caption text-fg-muted">
              <RenderNode :node="item.description" />
            </span>
            <span v-if="item.time" class="text-caption text-fg-muted">{{ item.time }}</span>
          </button>
          <div v-else class="flex w-full flex-col gap-0.5">
            <span class="text-small text-fg">
              <span v-if="item.unread" class="sr-only">{{ l.isUnread }}:</span>
              <span :class="cn(item.unread && 'font-medium')">
                <RenderNode :node="item.title" />
              </span>
            </span>
            <span v-if="item.description" class="line-clamp-2 text-caption text-fg-muted">
              <RenderNode :node="item.description" />
            </span>
            <span v-if="item.time" class="text-caption text-fg-muted">{{ item.time }}</span>
          </div>
          <div v-if="item.actions" class="relative z-10 flex flex-wrap gap-2">
            <RenderNode :node="item.actions" />
          </div>
        </div>
        <span aria-hidden="true" :class="cn('mt-1.5 size-2 shrink-0 rounded-full', item.unread && 'bg-primary')"></span>
      </li>
    </ul>
    <div v-if="footer || $slots.footer" class="flex justify-center border-t border-line p-2">
      <slot name="footer">{{ footer }}</slot>
    </div>
  </div>
</template>
