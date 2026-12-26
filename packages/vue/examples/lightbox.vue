<script setup lang="ts">
import { ref } from "vue";
import { Lightbox } from "@/components/ui/lightbox";

const open = ref<number | null>(null);
</script>

<template>
  <button @click="open = 0">…</button>
  <Lightbox v-model:index="open" :images="[{ src, alt: 'Hills at dawn' }]" />
</template>
