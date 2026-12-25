<script setup lang="ts">
import { useVueFlow } from "@vue-flow/core";
import { computed, useId } from "vue";

/** The dots behind the steps, which move and grow with them. */

const { viewport } = useVueFlow();
const id = useId();
const gap = computed(() => 20 * viewport.value.zoom);
</script>

<template>
  <svg aria-hidden="true" class="vue-flow__background vue-flow__container">
    <pattern :id="`dots-${id}`" :x="viewport.x % gap" :y="viewport.y % gap" :width="gap" :height="gap" patternUnits="userSpaceOnUse">
      <circle class="vue-flow__background-pattern dots" :cx="gap / 2" :cy="gap / 2" :r="0.75 * viewport.zoom" />
    </pattern>
    <rect width="100%" height="100%" :fill="`url(#dots-${id})`" />
  </svg>
</template>
