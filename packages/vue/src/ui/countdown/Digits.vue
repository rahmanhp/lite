<script setup lang="ts">
/** A number whose digits roll in when they change. */

const { text } = defineProps<{
  text: string;
}>();
</script>

<template>
  <span v-for="(digit, i) in [...text]" :key="`${text.length - i}-${digit}`" class="inline-block animate-digit-in">{{ digit }}</span>
</template>
