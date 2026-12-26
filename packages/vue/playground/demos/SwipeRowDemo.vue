<script setup lang="ts">
import { ArchiveStrokeIcon, EnvelopeOpenStrokeIcon, EnvelopeStrokeIcon, TrashStrokeIcon } from "@liteds/icons-vue";
import { h, shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { SwipeRow } from "@/components/ui/swipe-row";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { Status } from "./live-navigation";

const r = c.row;
const items = shallowRef(r.items.map((item) => ({ ...item, unread: item.unread as boolean })));
const remove = (id: string) => (items.value = items.value.filter((item) => item.id !== id));
</script>

<template>
  <div v-if="items.length === 0" class="flex flex-col items-center gap-3">
    <Status>{{ r.empty }}</Status>
    <Button variant="secondary" size="sm" @click="items = r.items.map((item) => ({ ...item, unread: item.unread as boolean }))">
      {{ c.again }}
    </Button>
  </div>
  <ul v-else :aria-label="r.label" class="w-full max-w-100 divide-y divide-line overflow-hidden rounded-lg border border-line bg-bg">
    <li v-for="item in items" :key="item.id">
      <SwipeRow
        :leading="[
          {
            label: item.unread ? r.read : r.unread,
            icon: item.unread ? h(EnvelopeOpenStrokeIcon) : h(EnvelopeStrokeIcon),
            tone: 'primary',
            onSelect: () => (items = items.map((one) => (one.id === item.id ? { ...one, unread: !one.unread } : one))),
          },
        ]"
        :trailing="[
          { label: r.archive, icon: h(ArchiveStrokeIcon), onSelect: () => remove(item.id) },
          { label: r.delete, icon: h(TrashStrokeIcon), tone: 'danger', onSelect: () => remove(item.id) },
        ]"
      >
        <div class="flex items-center gap-3 px-4 py-3">
          <span :class="cn('size-2 shrink-0 rounded-full', item.unread && 'bg-primary')"></span>
          <span class="min-w-0">
            <span :class="cn('block truncate text-small text-fg', item.unread && 'font-medium')">{{ item.from }}</span>
            <span class="block truncate text-caption text-fg-muted">{{ item.text }}</span>
          </span>
        </div>
      </SwipeRow>
    </li>
  </ul>
</template>
