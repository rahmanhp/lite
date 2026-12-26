<script setup lang="ts">
import { MagnifyingStrokeIcon, PlaceholderStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { EMOJI_GROUPS, type EmojiGroup } from "../emoji-data";
import { fieldText } from "../input-utils";
import { COLUMNS, ICONS, LABELS } from "./emoji-picker";

/**
 * Emoji in groups, with a search. The focus stays in the search field while the arrow keys move over the grid and
 * Enter picks, so people can type and choose without a mouse. Put it in a Popover to open it from a button.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onSelect"> {
  class?: HTMLAttributes["class"];
  /** Your own groups, or `EMOJI_GROUPS` with one of recent emoji in front. */
  groups?: EmojiGroup[];
  labels?: Partial<typeof LABELS>;
}
const { class: className, groups = EMOJI_GROUPS, labels } = defineProps<Props>();
const emit = defineEmits<{
  select: [emoji: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const list = useTemplateRef<HTMLDivElement>("list");
const field = useTemplateRef<HTMLInputElement>("field");
const query = ref("");
const active = ref(0);
const group = ref(groups[0]?.id);

const words = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean));
const found = computed(() =>
  groups.flatMap((g) => g.emojis).filter(({ name, words: more }) => words.value.every((word) => `${name} ${more ?? ""}`.includes(word))),
);
const shown = computed<EmojiGroup[]>(() =>
  words.value.length === 0
    ? groups
    : found.value.length > 0
      ? [
          {
            id: "results",
            label: l.value.results,
            emojis: found.value.filter((e, i) => found.value.findIndex((o) => o.emoji === e.emoji) === i),
          },
        ]
      : [],
);
const starts = computed(() => shown.value.map((_, i) => shown.value.slice(0, i).reduce((sum, g) => sum + g.emojis.length, 0)));
const flat = computed(() => shown.value.flatMap((g) => g.emojis));
const current = computed(() => flat.value[Math.min(active.value, flat.value.length - 1)]!);

const move = (to: number) => {
  const next = Math.min(flat.value.length - 1, Math.max(0, to));
  active.value = next;
  const el = document.getElementById(`${id}-${next}`);
  const box = list.value;
  if (!el || !box) return;
  // Scroll the grid only, past the sticky heading of the group.
  const top = el.offsetTop - 28;
  if (top < box.scrollTop) box.scrollTop = top;
  else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight)
    box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 4;
};
const onKeyDown = (event: KeyboardEvent) => {
  if (event.isComposing || flat.value.length === 0) return;
  const g = starts.value.findLastIndex((start) => start <= active.value);
  const column = (active.value - starts.value[g]!) % COLUMNS;
  const size = shown.value[g]!.emojis.length;
  if (event.key === "Enter") emit("select", current.value.emoji);
  else if (event.key === "ArrowRight") move(active.value + 1);
  else if (event.key === "ArrowLeft") move(active.value - 1);
  else if (event.key === "ArrowDown") {
    const next = active.value + COLUMNS;
    if (next < starts.value[g]! + size) move(next);
    else if (Math.floor((active.value - starts.value[g]!) / COLUMNS) < Math.floor((size - 1) / COLUMNS)) move(starts.value[g]! + size - 1);
    else if (shown.value[g + 1]) move(Math.min(starts.value[g + 1]! + column, starts.value[g + 1]! + shown.value[g + 1]!.emojis.length - 1));
  } else if (event.key === "ArrowUp") {
    if (active.value - COLUMNS >= starts.value[g]!) move(active.value - COLUMNS);
    else if (g > 0) {
      const last = shown.value[g - 1]!.emojis.length - 1;
      move(starts.value[g - 1]! + Math.min(last, last - (last % COLUMNS) + column));
    }
  } else return;
  event.preventDefault();
};

const jump = (to: EmojiGroup) => {
  const heading = document.getElementById(`${id}-${to.id}`)?.parentElement;
  if (heading && list.value) list.value.scrollTop = heading.offsetTop;
  group.value = to.id;
  active.value = starts.value[groups.indexOf(to)]!;
  field.value?.focus({ preventScroll: true });
};

function onInputInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value;
  active.value = 0;
  if (list.value) list.value.scrollTop = 0;
}

function onDivScroll(event: Event) {
  if (words.value.length > 0) return;
  const box = event.currentTarget as HTMLDivElement;
  const at = Array.from(box.children).findLastIndex((child) => (child as HTMLElement).offsetTop <= box.scrollTop + 8);
  if (groups[at] && groups[at].id !== group.value) group.value = groups[at].id;
}
</script>

<template>
  <div data-slot="emoji-picker" :class="cn('flex w-76 flex-col overflow-hidden rounded-lg bg-bg text-fg', className)">
    <div class="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3 text-small">
      <MagnifyingStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
      <input
        ref="field"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        :aria-controls="`${id}-list`"
        :aria-activedescendant="current ? `${id}-${Math.min(active, flat.length - 1)}` : undefined"
        :aria-label="l.search"
        :placeholder="l.search"
        autocomplete="off"
        :value="query"
        @input="onInputInput"
        @keydown="onKeyDown"
        :class="fieldText"
      />
    </div>
    <div v-if="words.length === 0" role="group" :aria-label="l.groups" class="flex shrink-0 justify-between border-b border-line px-2 py-1">
      <button
        v-for="g in groups"
        :key="g.id"
        type="button"
        :aria-label="g.label"
        :aria-pressed="g.id === group"
        @click="jump(g)"
        :class="
          cn(
            'flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors',
            g.id === group ? 'bg-primary-subtle text-link' : 'text-fg-muted hover:bg-muted hover:text-fg',
          )
        "
      >
        <component :is="ICONS[g.id] ?? PlaceholderStrokeIcon" aria-hidden="true" class="size-4.5" />
      </button>
    </div>
    <!-- Scrolling with a wheel or a finger moves the marked group along. -->
    <div
      ref="list"
      :id="`${id}-list`"
      role="listbox"
      :aria-label="l.search"
      @scroll="onDivScroll"
      :class="cn('relative h-60 overflow-y-auto overscroll-contain px-2 pb-2', shown.length === 0 && 'hidden')"
    >
      <div v-for="(g, i) in shown" :key="g.id" role="group" :aria-labelledby="`${id}-${g.id}`">
        <p :id="`${id}-${g.id}`" class="sticky top-0 z-10 flex h-7 items-center bg-bg px-1 text-caption font-medium text-fg-muted">
          {{ g.label }}
        </p>
        <div role="presentation" class="grid grid-cols-8">
          <span
            v-for="(item, j) in g.emojis"
            :key="item.emoji"
            :id="`${id}-${starts[i]! + j}`"
            role="option"
            :aria-selected="starts[i]! + j === active"
            :aria-label="item.name"
            @pointermove="starts[i]! + j !== active && (active = starts[i]! + j)"
            @click="emit('select', item.emoji)"
            :class="
              cn(
                'flex h-9 cursor-pointer items-center justify-center rounded-md text-h4 leading-none select-none active:scale-90',
                starts[i]! + j === active && 'bg-muted',
              )
            "
          >
            {{ item.emoji }}
          </span>
        </div>
      </div>
    </div>
    <p v-if="shown.length === 0" role="status" class="flex h-60 items-center justify-center text-small text-fg-muted">{{ l.empty }}</p>
    <div aria-hidden="true" class="flex h-10 shrink-0 items-center gap-2 border-t border-line px-3 text-caption text-fg-muted">
      <template v-if="current">
        <span class="text-h5 leading-none">{{ current.emoji }}</span>
        <span class="truncate first-letter:uppercase">{{ current.name }}</span>
      </template>
      <template v-else>{{ l.hint }}</template>
    </div>
  </div>
</template>
