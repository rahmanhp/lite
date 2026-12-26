<script setup lang="ts">
import { h } from "vue";
import { SwipeDeck } from "@/components/ui/swipe-deck";
import { dataDemo as c } from "@/content/data-demo";
import { TONES } from "./work";
</script>

<template>
  <SwipeDeck
    :aria-label="c.deck.label"
    :empty="c.deck.empty"
    class="max-w-64"
    :cards="
      c.deck.cards.map((card, i) => ({
        id: card.id,
        label: card.name,
        content: h('span', { class: 'flex size-full flex-col' }, [
          h(
            'span',
            {
              'aria-hidden': 'true',
              class: `flex flex-1 items-center justify-center text-display-section-mobile ${TONES[i % TONES.length]}`,
            },
            [card.emoji],
          ),
          h('span', { class: 'flex flex-col gap-0.5 p-4' }, [
            h('span', { class: 'text-body font-semibold text-fg' }, [card.name]),
            h('span', { class: 'text-small text-fg-muted' }, [card.detail]),
          ]),
        ]),
      }))
    "
  />
</template>
