<script lang="ts">
  import { Badge } from "@/components/ui/badge";
  import { Kanban } from "@/components/ui/kanban";
  import { PersonAvatar } from "@/components/ui/people-picker";
  import { dataDemo as c } from "@/content/data-demo";
  import type { Card } from "./work";

  let cards = $state.raw<Card[]>(c.kanban.cards.map((card) => ({ ...card })));
</script>

<Kanban
  bind:cards
  columns={[...c.kanban.columns]}
  onAdd={(column) => (cards = [...cards, { id: `new-${cards.length}`, column, title: c.kanban.newCard, label: "", due: "", person: "" }])}
  labels={{ board: c.kanban.label }}
>
  {#snippet renderCard(card)}
    {@const person = c.people.find((item) => item.id === card.person)}
    <span class="pr-7 text-small font-medium text-fg">{card.title}</span>
    {#if person}
      <span class="flex items-center gap-2 text-caption text-fg-muted">
        <Badge variant="secondary">
          {card.label}
        </Badge>
        {card.due}
        <PersonAvatar {person} class="ml-auto font-semibold" />
      </span>
    {/if}
  {/snippet}
</Kanban>
