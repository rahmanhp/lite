<script setup lang="ts">
import { shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { PersonAvatar } from "@/components/ui/people-picker";
import { Kanban } from "@/components/ui/kanban";
import { dataDemo as c } from "@/content/data-demo";
import type { Card } from "./work";

const cards = shallowRef<Card[]>(c.kanban.cards.map((card) => ({ ...card })));
const personOf = (card: Card) => c.people.find((item) => item.id === card.person);
</script>

<template>
  <Kanban
    v-model:cards="cards"
    :columns="[...c.kanban.columns]"
    @add="cards = [...cards, { id: `new-${cards.length}`, column: $event, title: c.kanban.newCard, label: '', due: '', person: '' }]"
    :labels="{ board: c.kanban.label }"
  >
    <template #card="{ card }">
      <span class="pr-7 text-small font-medium text-fg">{{ card.title }}</span>
      <span v-if="personOf(card)" class="flex items-center gap-2 text-caption text-fg-muted">
        <Badge variant="secondary">{{ card.label }}</Badge>
        {{ card.due }}
        <PersonAvatar :person="personOf(card)!" class="ml-auto font-semibold" />
      </span>
    </template>
  </Kanban>
</template>
