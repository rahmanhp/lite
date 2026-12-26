<script setup lang="ts">
import { SourceMark, Sources } from "@/components/ui/sources";
</script>

<template>
  <p>
    Start with one goal and one date.
    <SourceMark :source="sources[0]" :number="1" />
  </p>
  <Sources :items="sources" />
</template>
