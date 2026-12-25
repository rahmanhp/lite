<script setup lang="ts">
import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, ref } from "vue";
import { cn } from "@/lib/cn";
import { fill } from "../input-utils";
import { PersonAvatar } from "../people-picker";
import { LABELS, type OrgPerson, total } from "./org-chart";

const { person, level, layout, depth, onPersonSelect, l } = defineProps<{
  person: OrgPerson;
  level: number;
  layout: "tree" | "list";
  depth: number;
  onPersonSelect?: (person: OrgPerson) => void;
  l: typeof LABELS;
}>();

const reports = computed(() => person.reports ?? []);
const open = ref(level < depth);
const tree = computed(() => layout === "tree");
const Card = computed(() => (onPersonSelect ? "button" : "div"));
</script>

<template>
  <li
    v-if="layout === 'list'"
    :class="
      cn('relative pt-2', level > 1 && 'pl-5 before:absolute before:top-9 before:left-0 before:h-px before:w-5 before:bg-line-strong')
    "
  >
    <div class="flex items-center gap-2">
      <component
        :is="Card"
        :type="onPersonSelect ? 'button' : undefined"
        @click="onPersonSelect?.(person)"
        :class="
          cn(
            'flex items-center gap-2.5 rounded-md border border-line bg-bg p-2.5 text-left',
            tree ? 'w-44' : 'min-w-0 flex-1',
            onPersonSelect && 'cursor-pointer transition-colors hover:bg-muted',
          )
        "
      >
        <PersonAvatar :person="person" class="size-8 text-caption font-semibold" />
        <span class="flex min-w-0 flex-col">
          <span class="truncate text-small font-medium text-fg">{{ person.name }}</span>
          <span v-if="person.detail" class="truncate text-caption text-fg-muted">{{ person.detail }}</span>
        </span>
      </component>
      <button
        v-if="reports.length > 0"
        type="button"
        :aria-expanded="open"
        :aria-label="fill(open ? l.hide : l.show, { name: person.name, count: total(person) })"
        @click="open = !open"
        class="relative z-10 inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-line-strong bg-bg px-1 text-caption text-fg-muted tabular-nums transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3"
      >
        <MinusStrokeIcon v-if="open" aria-hidden="true" />
        <PlusStrokeIcon v-else aria-hidden="true" />
        <template v-if="!open">{{ total(person) }}</template>
      </button>
    </div>
    <ul
      v-if="open && reports.length > 0"
      role="list"
      :class="cn('animate-fade-in', tree ? 'flex items-start pt-5' : 'ml-5 flex flex-col border-l border-line-strong')"
    >
      <Branch
        v-for="report in reports"
        :key="report.id"
        :person="report"
        :level="level + 1"
        :layout="layout"
        :depth="depth"
        :on-person-select="onPersonSelect"
        :l="l"
      />
    </ul>
  </li>
  <li
    v-else
    :class="
      cn(
        'flex flex-col items-center px-2',
        // The line to the person above, and the line that joins the people next to each other.
        level > 1 &&
          'relative before:absolute before:-top-5 before:left-1/2 before:h-5 before:w-px before:bg-line-strong after:absolute after:-top-5 after:h-px after:bg-line-strong not-first:not-last:after:inset-x-0 first:after:right-0 first:after:left-1/2 last:after:right-1/2 last:after:left-0 only:after:hidden',
      )
    "
  >
    <component
      :is="Card"
      :type="onPersonSelect ? 'button' : undefined"
      @click="onPersonSelect?.(person)"
      :class="
        cn(
          'flex items-center gap-2.5 rounded-md border border-line bg-bg p-2.5 text-left',
          tree ? 'w-44' : 'min-w-0 flex-1',
          onPersonSelect && 'cursor-pointer transition-colors hover:bg-muted',
        )
      "
    >
      <PersonAvatar :person="person" class="size-8 text-caption font-semibold" />
      <span class="flex min-w-0 flex-col">
        <span class="truncate text-small font-medium text-fg">{{ person.name }}</span>
        <span v-if="person.detail" class="truncate text-caption text-fg-muted">{{ person.detail }}</span>
      </span>
    </component>
    <span v-if="reports.length > 0" class="flex flex-col items-center">
      <span aria-hidden="true" class="h-3 w-px bg-line-strong"></span>
      <button
        type="button"
        :aria-expanded="open"
        :aria-label="fill(open ? l.hide : l.show, { name: person.name, count: total(person) })"
        @click="open = !open"
        class="relative z-10 inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-line-strong bg-bg px-1 text-caption text-fg-muted tabular-nums transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3"
      >
        <MinusStrokeIcon v-if="open" aria-hidden="true" />
        <PlusStrokeIcon v-else aria-hidden="true" />
        <template v-if="!open">{{ total(person) }}</template>
      </button>
      <!-- Down to the line of the next row, which starts 20px above it. -->
      <span v-if="open" aria-hidden="true" class="h-3 w-px bg-line-strong"></span>
    </span>
    <ul
      v-if="open && reports.length > 0"
      role="list"
      :class="cn('animate-fade-in', tree ? 'flex items-start pt-5' : 'ml-5 flex flex-col border-l border-line-strong')"
    >
      <Branch
        v-for="report in reports"
        :key="report.id"
        :person="report"
        :level="level + 1"
        :layout="layout"
        :depth="depth"
        :on-person-select="onPersonSelect"
        :l="l"
      />
    </ul>
  </li>
</template>
