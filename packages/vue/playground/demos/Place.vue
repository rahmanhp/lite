<script setup lang="ts">
import { computed } from "vue";
import { PLACES } from "./scenes";

const { index } = defineProps<{
  index: number;
}>();

const skyMiddle = computed(() => PLACES[index % PLACES.length]);
</script>

<template>
  <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="aspect-16/9 w-full">
    <rect width="320" height="180" :fill="skyMiddle[0]"></rect>
    <circle :cx="70 + index * 40" cy="50" r="20" fill="#fff" opacity="0.8"></circle>
    <path
      :d="index % 2 ? 'M0 130 40 80h40v30h40V60h50v50h40V85h50v30h60v65H0Z' : 'M0 130 80 70l60 50 80-70 100 80v50H0Z'"
      :fill="skyMiddle[1]"
    ></path>
    <path d="M0 150c100-30 200 10 320-10v40H0Z" :fill="skyMiddle[2]"></path>
  </svg>
</template>
