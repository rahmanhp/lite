<script setup lang="ts">
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
</script>

<template>
  <Suggestions aria-label="Suggestions">
    <Suggestion @select="send">Plan my week</Suggestion>
    <Suggestion @select="send">Draft a reply</Suggestion>
  </Suggestions>
</template>
