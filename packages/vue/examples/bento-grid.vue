<script setup lang="ts">
import { SunStrokeIcon } from "@liteds/icons-vue";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
</script>

<template>
  <BentoGrid>
    <BentoCard :columns="2" title="At home on every screen" description="From a phone to a wide display." href="/screens">
      <img :src="src" alt="" class="size-full object-cover" />
    </BentoCard>
    <BentoCard title="Light and dark" description="Both come from the same tokens.">
      <template #icon><SunStrokeIcon /></template>
    </BentoCard>
  </BentoGrid>
</template>
