<script setup lang="ts">
import { computed } from "vue";
import { DAY, NIGHT } from "./scenes";

const { night = false, label } = defineProps<{
  night?: boolean;
  label: string;
}>();

const c = computed(() => (night ? NIGHT : DAY));
const id = computed(() => (night ? "valley-night" : "valley-day"));
</script>

<template>
  <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" role="img" :aria-label="label">
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" :stop-color="c.sky[0]"></stop>
        <stop offset="1" :stop-color="c.sky[1]"></stop>
      </linearGradient>
    </defs>
    <rect width="640" height="360" :fill="`url(#${id})`"></rect>
    <circle cx="450" cy="95" r="34" :fill="c.sun"></circle>
    <template v-if="night">
      <circle
        v-for="(x, i) in [60, 130, 210, 290, 350, 540, 600]"
        :key="x"
        :cx="x"
        :cy="30 + ((i * 37) % 90)"
        :r="1.5 + (i % 2)"
        fill="#fff"
      ></circle>
    </template>
    <path d="M0 220 120 120l90 80 110-110 130 130 90-60 100 80v140H0Z" :fill="c.far"></path>
    <path d="M0 270c120-60 220-40 320 0s220 20 320-30v120H0Z" :fill="c.near"></path>
    <path d="M0 320c160-40 300-10 640 0v40H0Z" :fill="c.front"></path>
    <path d="M150 285v-34l24-18 24 18v34Z" :fill="night ? '#0d1528' : '#fff'"></path>
    <rect x="168" y="258" width="12" height="14" :fill="night ? '#ffd166' : '#5b7fa8'"></rect>
  </svg>
</template>
