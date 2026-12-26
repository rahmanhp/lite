<script lang="ts">
  import { SwipeDeck } from "@/components/ui/swipe-deck";
</script>

{#snippet content(photo: (typeof photos)[number])}
  <Photo {...photo} />
{/snippet}

<SwipeDeck
  aria-label="Photos to keep"
  labels={{ left: "Delete", right: "Keep" }}
  cards={photos.map((photo) => ({ id: photo.id, label: photo.name, content: [content, photo] }))}
  onSwipe={(card, side) => save(card.id, side === "right")}
/>
