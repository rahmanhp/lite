<script setup lang="ts">
import { ArchiveStrokeIcon, DownloadStrokeIcon } from "@liteds/icons-vue";
import { shallowRef } from "vue";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { fill } from "@/components/ui/input-utils";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { Status } from "./live-navigation";

const a = c.actionBar;
const items = shallowRef<readonly (typeof a.items)[number][]>(a.items);
const picked = shallowRef<string[]>([a.items[0].id, a.items[1].id]);

function onButtonClick() {
  items.value = items.value.filter((item) => !picked.value.includes(item.id));
  picked.value = [];
}
</script>

<template>
  <div class="relative w-full max-w-120 pb-20 text-left">
    <div v-if="items.length === 0" class="flex flex-col items-center gap-3 py-8">
      <Status>{{ a.empty }}</Status>
      <Button variant="secondary" size="sm" @click="items = a.items">{{ c.again }}</Button>
    </div>
    <ul v-else :aria-label="a.list" class="divide-y divide-line rounded-lg border border-line bg-bg">
      <li
        v-for="item in items"
        :key="item.id"
        :class="cn('flex items-center gap-3 px-4 py-3 text-small text-fg', picked.includes(item.id) && 'bg-primary-subtle')"
      >
        <Checkbox
          :aria-label="fill(a.select, { title: item.title })"
          :model-value="picked.includes(item.id)"
          @update:model-value="picked = $event ? [...picked, item.id] : picked.filter((id) => id !== item.id)"
        />
        <span class="flex-1 font-medium">{{ item.title }}</span>
        <span class="text-fg-muted tabular-nums">{{ item.detail }}</span>
      </li>
    </ul>
    <ActionBar position="absolute" :count="picked.length" @clear="picked = []">
      <Button variant="ghost" size="sm" class="max-sm:px-2">
        <DownloadStrokeIcon aria-hidden="true" />
        <span class="max-sm:sr-only">{{ a.download }}</span>
      </Button>
      <Button variant="ghost" size="sm" class="max-sm:px-2" @click="onButtonClick">
        <ArchiveStrokeIcon aria-hidden="true" />
        <span class="max-sm:sr-only">{{ a.archive }}</span>
      </Button>
    </ActionBar>
  </div>
</template>
