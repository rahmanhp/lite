<script setup lang="ts">
import { Marquee } from "@/components/ui/marquee";
</script>

<template>
  <Marquee aria-label="Companies that use it" role="group" :duration="30" gap="3rem">
    <Logo v-for="logo in logos" :key="logo.name" v-bind="logo" />
  </Marquee>
</template>
