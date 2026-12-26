<script setup lang="ts">
import { InlineEdit } from "@/components/ui/inline-edit";
</script>

<template>
  <InlineEdit label="Project name" :value="name" @save="rename($event)" class="text-h4" />
</template>
