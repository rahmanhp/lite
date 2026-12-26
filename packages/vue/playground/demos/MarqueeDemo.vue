<script setup lang="ts">
import {
  FolderStrokeIcon,
  LightningStrokeIcon,
  ShoppingBagStrokeIcon,
  SparkleStrokeIcon,
  SunStrokeIcon,
  SwatchesStrokeIcon,
} from "@liteds/icons-vue";
import { Marquee } from "@/components/ui/marquee";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { person } from "./live-effects";

const { kind = "logos" } = defineProps<{
  kind?: "vertical" | "quotes" | "logos";
}>();

const icons = [SwatchesStrokeIcon, SunStrokeIcon, LightningStrokeIcon, FolderStrokeIcon, SparkleStrokeIcon, ShoppingBagStrokeIcon];
</script>

<template>
  <Marquee v-if="kind === 'logos'" role="group" :aria-label="c.marquee.label" gap="3rem" :duration="30" class="py-4">
    <span
      v-for="(name, i) in c.marquee.companies"
      :key="name"
      class="flex shrink-0 items-center gap-2 text-h5 whitespace-nowrap text-fg-muted"
    >
      <component :is="icons[i]" aria-hidden="true" class="size-6" />
      {{ name }}
    </span>
  </Marquee>
  <div
    v-else-if="kind === 'vertical'"
    role="group"
    :aria-label="c.marquee.quotesLabel"
    class="grid h-100 w-full max-w-160 grid-rows-1 gap-4 sm:grid-cols-2"
  >
    <Marquee vertical :duration="24">
      <TestimonialCard v-for="quote in c.quotes" :key="quote.name" :name="quote.name" :role="quote.role" class="w-full">
        <template #avatar><component :is="person(quote)" /></template>
        {{ quote.text }}
      </TestimonialCard>
    </Marquee>
    <Marquee vertical reverse :duration="28" class="max-sm:hidden">
      <TestimonialCard v-for="quote in [...c.quotes].reverse()" :key="quote.name" :name="quote.name" :role="quote.role" class="w-full">
        <template #avatar><component :is="person(quote)" /></template>
        {{ quote.text }}
      </TestimonialCard>
    </Marquee>
  </div>
  <Marquee v-else role="group" :aria-label="c.marquee.quotesLabel" :duration="50">
    <TestimonialCard v-for="quote in c.quotes" :key="quote.name" :name="quote.name" :role="quote.role" class="w-72 shrink-0">
      <template #avatar><component :is="person(quote)" /></template>
      {{ quote.text }}
    </TestimonialCard>
  </Marquee>
</template>
