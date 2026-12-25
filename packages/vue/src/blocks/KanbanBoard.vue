<script setup lang="ts">
import { computed, h, ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Kanban, type KanbanCard, type KanbanColumn } from "@/components/ui/kanban";

type Card = KanbanCard & { person: string; label: string; due?: string };

/** Example content: replace it with your own. */
const content = {
  title: "Website refresh",
  progress: (done: number, total: number) => `${done} of ${total} done`,
  filter: "Show the tasks of",
  created: "New task",
  people: { DK: "Dina Kusuma", BS: "Bima Surya", NL: "Nadia Lestari" } as Record<string, string>,
  columns: [
    { id: "todo", title: "To do" },
    { id: "doing", title: "In progress", tone: "blue", limit: 3 },
    { id: "review", title: "Review", tone: "amber" },
    { id: "done", title: "Done", tone: "green" },
  ] as KanbanColumn[],
  cards: [
    { id: "photos", column: "todo", title: "Choose photos for the team page", person: "NL", label: "Content", due: "12 Jan" },
    { id: "forms", column: "todo", title: "Test the forms with a screen reader", person: "BS", label: "Quality" },
    { id: "menu", column: "doing", title: "Menu for small phones", person: "BS", label: "Code", due: "6 Jan" },
    { id: "pricing", column: "doing", title: "Rewrite the pricing page", person: "DK", label: "Content", due: "8 Jan" },
    { id: "speed", column: "review", title: "Load the first page in a second", person: "BS", label: "Code" },
    { id: "colors", column: "done", title: "Agree on the colors", person: "DK", label: "Design" },
  ] as Card[],
};

/** One project as a board. Cards move between columns, and one press shows the tasks of one person. */

const cards = shallowRef(content.cards);
const person = ref<string | null>(null);
const shown = computed(() => (person.value ? cards.value.filter((card) => card.person === person.value) : cards.value));
</script>

<template>
  <div class="flex w-full max-w-300 flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p role="status" class="text-small text-fg-muted">
          {{ content.progress(cards.filter((card) => card.column === "done").length, cards.length) }}
        </p>
      </div>
      <FilterChips :aria-label="content.filter" class="w-auto">
        <FilterChip
          v-for="[id, name] in Object.entries(content.people)"
          :key="id"
          :model-value="person === id"
          @update:model-value="person = $event ? id : null"
        >
          {{ name.split(" ")[0] }}
        </FilterChip>
      </FilterChips>
    </div>
    <!-- The hidden cards of other people keep their place. -->
    <Kanban
      :columns="content.columns"
      :cards="
        shown.map((card) => ({
          ...card,
          meta: h('span', { class: 'flex w-full items-center gap-2' }, [
            h(Badge, { variant: 'secondary' }, () => [card.label]),
            h('span', { class: 'text-caption text-fg-muted' }, [card.due]),
            h(Avatar, { size: 24, class: 'ml-auto' }, () => [
              h(AvatarFallback, { title: content.people[card.person] }, () => [card.person]),
            ]),
          ]),
        }))
      "
      @update:cards="cards = [...$event, ...cards.filter((card) => !$event.some((one) => one.id === card.id))]"
      @add="
        cards = [...cards, { id: `card-${cards.length}`, column: $event, title: content.created, person: person ?? 'DK', label: 'Content' }]
      "
    />
  </div>
</template>
