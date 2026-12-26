<script setup lang="ts">
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { person } from "./live-effects";

const { large = false } = defineProps<{
  large?: boolean;
}>();

const [first, second, third] = c.quotes;
</script>

<template>
  <TestimonialCard v-if="large" size="lg" :name="first.name" :role="first.role">
    <template #avatar><component :is="person(first)" /></template>{{ first.text }}</TestimonialCard
  >
  <div v-else class="grid w-full max-w-160 gap-4 sm:grid-cols-2">
    <TestimonialCard v-for="quote in [second, third]" :key="quote.name" :name="quote.name" :role="quote.role" :rating="quote.rating">
      <template #avatar><component :is="person(quote)" /></template>
      {{ quote.text }}
    </TestimonialCard>
  </div>
</template>
