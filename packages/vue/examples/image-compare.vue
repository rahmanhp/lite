<script setup lang="ts">
import { ImageCompare } from "@/components/ui/image-compare";
</script>

<template>
  <ImageCompare>
    <template #before><img src="/old.jpg" alt="The kitchen with brown tiles" /></template>
    <template #after><img src="/new.jpg" alt="The kitchen with white walls" /></template>
  </ImageCompare>
</template>
