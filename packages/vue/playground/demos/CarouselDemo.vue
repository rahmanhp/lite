<script setup lang="ts">
import { Carousel } from "@/components/ui/carousel";
import { dataDemo as c } from "@/content/data-demo";
import Place from "./Place.vue";

const { quotes = false } = defineProps<{
  quotes?: boolean;
}>();
</script>

<template>
  <Carousel v-if="quotes" :aria-label="c.carousel.quotes" class="max-w-120 text-left">
    <figure v-for="quote in c.carousel.said" :key="quote.name" class="flex h-full flex-col gap-3 rounded-lg border border-line bg-bg p-6">
      <blockquote class="text-body-lg text-fg">{{ quote.text }}</blockquote>
      <figcaption class="text-small text-fg-muted">{{ quote.name }}</figcaption>
    </figure>
  </Carousel>
  <Carousel v-else :aria-label="c.carousel.label" :per-view="3" class="text-left">
    <div v-for="(place, i) in c.carousel.places" :key="place.name" class="overflow-hidden rounded-lg border border-line bg-bg">
      <Place :index="i" />
      <div class="flex flex-col gap-0.5 p-3">
        <p class="text-small font-semibold text-fg">{{ place.name }}</p>
        <p class="text-caption text-fg-muted">{{ place.detail }}</p>
        <p class="pt-1 text-small text-fg">{{ place.price }}</p>
      </div>
    </div>
  </Carousel>
</template>
