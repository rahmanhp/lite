<script setup lang="ts">
import { ref } from "vue";
import { fill } from "@/components/ui/input-utils";
import { Lightbox } from "@/components/ui/lightbox";
import { navigationDemo as c } from "@/content/navigation-demo";
import { pictures } from "./live-navigation";

const open = ref<number | null>(null);
</script>

<template>
  <div class="grid w-full max-w-120 grid-cols-2 gap-3 sm:grid-cols-4">
    <button
      v-for="(picture, i) in pictures"
      :key="picture.alt"
      type="button"
      :aria-label="fill(c.lightbox.open, { alt: picture.alt })"
      @click="open = i"
      class="aspect-square cursor-zoom-in overflow-hidden rounded-lg border border-line"
    >
      <!-- eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself -->
      <img :src="picture.src" alt="" class="size-full object-cover transition-transform duration-(--duration-slow) hover:scale-105" />
    </button>
  </div>
  <Lightbox v-model:index="open" :images="pictures" />
</template>
