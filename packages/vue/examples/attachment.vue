<script setup lang="ts">
import { Attachment } from "@/components/ui/attachment";
</script>

<template>
  <Attachment name="brief.pdf" :size="1_200_000" status="uploading" :progress="60" @remove="remove" />
</template>
