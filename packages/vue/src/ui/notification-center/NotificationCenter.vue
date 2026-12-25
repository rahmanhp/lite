<script setup lang="ts">
import { BellStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "../icon-button";
import { fill } from "../input-utils";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { LABELS, type NotificationEntry } from "./notification-center";
import NotificationList from "./NotificationList.vue";

/** A bell with the number of unread messages. It opens the list. */

defineOptions({ inheritAttrs: false });
const {
  footer,
  onSelect,
  onMarkAllRead,
  labels,
  items,
  align = "end",
  open = undefined,
  "onUpdate:open": onOpenChange,
  class: className,
} = defineProps<{
  /** A link or a button at the bottom, such as "See all". */
  footer?: string;
  /** Called when people open one. Mark it as read here. */
  onSelect?: (id: string) => void;
  labels?: Partial<typeof LABELS>;
  items: readonly NotificationEntry[];
  onMarkAllRead?: () => void;
  align?: "start" | "center" | "end";
  open?: boolean;
  "onUpdate:open"?: (open: boolean) => void;
  class?: HTMLAttributes["class"];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const count = computed(() => items.filter((item) => item.unread).length);
</script>

<template>
  <Popover :open="open" @update:open="onOpenChange">
    <PopoverTrigger
      data-slot="notification-center"
      :aria-label="count > 0 ? fill(l.unread, { count }) : l.none"
      :class="cn(iconButtonVariants({ variant: 'ghost' }), 'relative', className)"
    >
      <BellStrokeIcon aria-hidden="true" />
      <span
        v-if="count > 0"
        :key="count"
        aria-hidden="true"
        class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 animate-spring-in items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
      >
        {{ count > 99 ? "99+" : count }}
      </span>
    </PopoverTrigger>
    <PopoverContent
      :align="align"
      :aria-label="l.title"
      :collision-padding="16"
      class="max-h-[min(32rem,var(--reka-popover-content-available-height))] w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
    >
      <NotificationList :labels="labels" :items="items" :on-select="onSelect" :on-mark-all-read="onMarkAllRead" v-bind="$attrs">
        <template v-if="footer || $slots.footer" #footer>
          <slot name="footer">{{ footer }}</slot>
        </template>
      </NotificationList>
    </PopoverContent>
  </Popover>
</template>
