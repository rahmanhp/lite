<script setup lang="ts">
import { Avatar } from "@/components/ui/avatar";
import { TestimonialCard } from "@/components/ui/testimonial-card";
</script>

<template>
  <TestimonialCard name="Ayu Pratama" role="Designer, Studio Kita" :rating="5">
    <template #avatar><Avatar>…</Avatar></template>
    <template #default>We changed one color and every page followed.</template>
  </TestimonialCard>
</template>
