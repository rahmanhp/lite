<script setup lang="ts">
import { h } from "vue";
import { SwipeDeck } from "@/components/ui/swipe-deck";

function onSwipeDeckSwipe(card: SwipeCard, side: SwipeSide) {
  save(card.id, side === "right");
}
</script>

<template>
  <SwipeDeck
    aria-label="Photos to keep"
    :labels="{ left: 'Delete', right: 'Keep' }"
    :cards="photos.map((photo) => ({ id: photo.id, label: photo.name, content: h(Photo, { ...photo }) }))"
    @swipe="onSwipeDeckSwipe"
  />
</template>
