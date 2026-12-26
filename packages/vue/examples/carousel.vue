<script setup lang="ts">
import { Carousel } from "@/components/ui/carousel";
</script>

<template>
  <Carousel aria-label="Photos of the room" :per-view="3">
    <img v-for="photo in photos" :key="photo.src" v-bind="photo" />
  </Carousel>
</template>
