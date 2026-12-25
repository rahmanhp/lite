<script setup lang="ts">
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { toneSoft } from "../data-utils";
import { fill } from "../input-utils";
import { PersonAvatar } from "../people-picker";
import { RenderNode } from "../render-node";
import { type ActivityItem, LABELS } from "./activity-feed";

/** What people did, newest first and by day. New items come in at the top. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Newest first. */
  items: ActivityItem[];
  /** Items shown at first; a button shows more. */
  pageSize?: number;
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, pageSize = 10, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const shown = ref(pageSize);
const groups = computed(() => {
  const days: { day?: string; items: ActivityItem[] }[] = [];
  for (const item of items.slice(0, shown.value)) {
    const last = days[days.length - 1];
    if (last && last.day === item.day) last.items.push(item);
    else days.push({ day: item.day, items: [item] });
  }
  return days;
});
</script>

<template>
  <div data-slot="activity-feed" role="group" :aria-label="l.feed" :class="cn('flex w-full flex-col gap-5 text-left', className)">
    <p v-if="items.length === 0" class="py-10 text-center text-small text-fg-muted">{{ l.empty }}</p>
    <div v-for="(group, g) in groups" :key="group.day ?? g" class="flex flex-col gap-3">
      <h4 v-if="group.day" class="text-caption font-semibold text-fg-muted">{{ group.day }}</h4>
      <ul role="list" class="flex flex-col">
        <li v-for="item in group.items" :key="item.id" class="group/activity flex animate-message-in gap-3">
          <span class="flex shrink-0 flex-col items-center">
            <span class="relative flex">
              <PersonAvatar v-if="item.person" :person="item.person" class="size-8 text-caption font-semibold" />
              <span
                v-else
                :class="cn('flex size-8 items-center justify-center rounded-full [&_svg]:size-4', toneSoft[item.tone ?? 'neutral'])"
              >
                <RenderNode :node="item.icon" />
              </span>
              <span
                v-if="item.person && item.icon"
                :class="
                  cn(
                    'absolute -right-1.5 -bottom-1.5 flex size-4 items-center justify-center rounded-full ring-2 ring-bg [&_svg]:size-2.5',
                    toneSoft[item.tone ?? 'neutral'],
                  )
                "
              >
                <RenderNode :node="item.icon" />
              </span>
            </span>
            <span aria-hidden="true" class="my-1.5 w-px flex-1 bg-line group-last/activity:hidden"></span>
          </span>
          <div class="flex min-w-0 flex-1 flex-col gap-2 pt-1.5 pb-5 group-last/activity:pb-0">
            <div class="flex items-baseline justify-between gap-3">
              <p
                class="min-w-0 text-small wrap-anywhere text-fg-muted [&_a]:font-medium [&_a]:text-fg [&_a]:hover:underline [&_strong]:font-medium [&_strong]:text-fg"
              >
                <strong v-if="item.person">{{ item.person.name }}</strong>
                <RenderNode :node="item.action" />
              </p>
              <span class="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
                <time :datetime="item.dateTime">{{ item.time }}</time>
                <span v-if="item.unread" class="size-2 rounded-full bg-primary">
                  <span class="sr-only">{{ l.unread }}</span>
                </span>
              </span>
            </div>
            <div v-if="item.detail" class="rounded-md border border-line bg-surface px-3 py-2 text-small text-fg">
              <RenderNode :node="item.detail" />
            </div>
          </div>
        </li>
      </ul>
    </div>
    <Button v-if="items.length > shown" size="sm" variant="secondary" @click="shown = shown + pageSize" class="self-center">
      {{ fill(l.more, { count: Math.min(pageSize, items.length - shown) }) }}
    </Button>
  </div>
</template>
