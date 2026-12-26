<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { checkboxVariants } from "../checkbox";
import { fill } from "../input-utils";
import { SearchInput } from "../search-input";
import { LABELS, type TransferItem } from "./transfer-list";

const {
  title,
  items,
  picked,
  searchable,
  labels: l,
} = defineProps<{
  title: string;
  items: TransferItem[];
  picked: string[];
  searchable: boolean;
  labels: typeof LABELS;
}>();
const emit = defineEmits<{
  pick: [ids: string[]];
  move: [ids: string[]];
}>();

const id = useId();
const list = useTemplateRef<HTMLUListElement>("list");
const query = ref("");
const wanted = ref(0);
const rows = computed(() =>
  items.filter((item) => `${item.label} ${item.detail ?? ""}`.toLowerCase().includes(query.value.trim().toLowerCase())),
);
const active = computed(() => Math.min(wanted.value, rows.value.length - 1));
const free = computed(() => rows.value.filter((item) => !item.disabled).map((item) => item.id));
const on = computed(() => free.value.filter((item) => picked.includes(item)).length);

const toggle = (item: TransferItem) => {
  if (!item.disabled) emit("pick", picked.includes(item.id) ? picked.filter((other) => other !== item.id) : [...picked, item.id]);
};
const go = (to: number) => {
  wanted.value = to;
  const box = list.value;
  const row = box?.children[to] as HTMLElement | undefined;
  if (!box || !row) return;
  if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 4;
  else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
    box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 4;
};
const onKeyDown = (event: KeyboardEvent) => {
  if (rows.value.length === 0) return;
  if (event.key === "ArrowDown") go(Math.min(rows.value.length - 1, active.value + 1));
  else if (event.key === "ArrowUp") go(Math.max(0, active.value - 1));
  else if (event.key === "Home") go(0);
  else if (event.key === "End") go(rows.value.length - 1);
  else if (event.key === " ") toggle(rows.value[active.value]!);
  else if (event.key === "Enter")
    emit("move", picked.length > 0 ? picked : rows.value[active.value]!.disabled ? [] : [rows.value[active.value]!.id]);
  else if (event.key.toLowerCase() === "a" && (event.metaKey || event.ctrlKey))
    emit("pick", on.value === free.value.length ? [] : free.value);
  else return;
  event.preventDefault();
};

function onSearchInputUpdateModelValue(next: string) {
  query.value = next;
  wanted.value = 0;
}
</script>

<template>
  <section :aria-labelledby="`${id}-title`" class="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-bg">
    <header class="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
      <h3 :id="`${id}-title`" class="truncate text-small font-medium text-fg">{{ title }}</h3>
      <span class="shrink-0 text-caption text-fg-muted tabular-nums">
        {{ fill(l.count, { selected: picked.length, total: items.length }) }}
      </span>
    </header>
    <div v-if="searchable" class="border-b border-line p-2">
      <SearchInput
        size="sm"
        :aria-label="fill(l.search, { list: title })"
        :placeholder="fill(l.search, { list: title })"
        :model-value="query"
        @update:model-value="onSearchInputUpdateModelValue"
      />
    </div>
    <div class="relative h-56">
      <ul
        ref="list"
        role="listbox"
        :tabindex="0"
        aria-multiselectable="true"
        :aria-labelledby="`${id}-title`"
        :aria-activedescendant="active >= 0 ? `${id}-${rows[active]!.id}` : undefined"
        @keydown="onKeyDown"
        class="group/list relative h-full overflow-y-auto overscroll-contain p-1 focus-visible:-outline-offset-2"
      >
        <li
          v-for="(item, i) in rows"
          :key="item.id"
          :id="`${id}-${item.id}`"
          role="option"
          :aria-selected="picked.includes(item.id)"
          :aria-disabled="item.disabled || undefined"
          @click="
            () => {
              wanted = i;
              toggle(item);
            }
          "
          @dblclick="!item.disabled && emit('move', [item.id])"
          :class="
            cn(
              'flex min-h-9 animate-fade-in items-center gap-2.5 rounded-sm px-2 py-1 text-small text-fg transition-colors select-none',
              item.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-muted',
              i === active && 'group-focus-visible/list:bg-muted',
            )
          "
        >
          <span
            aria-hidden="true"
            :data-state="picked.includes(item.id) ? 'checked' : 'unchecked'"
            :class="cn(checkboxVariants({ size: 'md' }), 'cursor-[inherit]')"
          >
            <CheckStrokeIcon v-if="picked.includes(item.id)" class="animate-spring-in" />
          </span>
          <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
          <span v-if="item.detail" class="shrink-0 text-caption text-fg-muted">{{ item.detail }}</span>
        </li>
      </ul>
      <p v-if="rows.length === 0" class="pointer-events-none absolute inset-0 flex items-center justify-center text-small text-fg-muted">
        {{ items.length === 0 ? l.empty : l.noMatch }}
      </p>
    </div>
  </section>
</template>
