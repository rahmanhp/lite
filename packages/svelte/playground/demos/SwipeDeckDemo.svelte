<script lang="ts">
  import { SwipeDeck } from "@/components/ui/swipe-deck";
  import { dataDemo as c } from "@/content/data-demo";
  import { TONES } from "./work";
</script>

{#snippet content([card, i]: [any, number])}
  <span class="flex size-full flex-col">
    <span aria-hidden="true" class={`flex flex-1 items-center justify-center text-display-section-mobile ${TONES[i % TONES.length]}`}>
      {card.emoji}
    </span>
    <span class="flex flex-col gap-0.5 p-4">
      <span class="text-body font-semibold text-fg">{card.name}</span>
      <span class="text-small text-fg-muted">{card.detail}</span>
    </span>
  </span>
{/snippet}

<SwipeDeck
  aria-label={c.deck.label}
  empty={c.deck.empty}
  class="max-w-64"
  cards={c.deck.cards.map((card, i) => ({
    id: card.id,
    label: card.name,
    content: [content, [card, i]] as const,
  }))}
/>
