<script setup lang="ts">
import { AspectRatio } from "@/components/ui/aspect-ratio";
</script>

<template>
  <AspectRatio :ratio="16 / 9">
    <img src="/cover.jpg" alt="The team at work" class="size-full rounded-md object-cover" />
  </AspectRatio>
</template>
