import { SwipeDeck } from "@/components/ui/swipe-deck";

<SwipeDeck
  aria-label="Photos to keep"
  labels={{ left: "Delete", right: "Keep" }}
  cards={photos.map((photo) => ({ id: photo.id, label: photo.name, content: <Photo {...photo} /> }))}
  onSwipe={(card, side) => save(card.id, side === "right")}
/>
