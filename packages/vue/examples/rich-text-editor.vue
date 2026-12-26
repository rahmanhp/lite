<script setup lang="ts">
import { RichTextEditor } from "@/components/ui/rich-text-editor";
</script>

<template>
  <RichTextEditor v-model="html" aria-label="Description" placeholder="Write something" />
</template>
