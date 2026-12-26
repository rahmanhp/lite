<script setup lang="ts">
import { AnimatedList } from "@/components/ui/animated-list";
</script>

<template>
  <AnimatedList aria-label="New orders" :interval="900">
    <OrderRow v-for="order in orders" :key="order.id" v-bind="order" />
  </AnimatedList>
</template>
