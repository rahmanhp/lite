<script setup lang="ts">
import { TagInput } from "@/components/ui/tag-input";
</script>

<template>
  <TagInput v-model="labels" aria-label="Labels" placeholder="Add a label" />
</template>
