<script setup lang="ts">
import { WebPreview } from "@/components/ui/web-preview";
</script>

<template>
  <WebPreview v-model:device="device" title="The welcome page" src="https://preview.example.com" />
</template>
