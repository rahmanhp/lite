<script setup lang="ts">
import { ArtifactPanel } from "@/components/ui/artifact-panel";
</script>

<template>
  <ArtifactPanel v-model:version="version" title="Welcome page" type="Web page" :code="source" :versions="3" @close="close">
    <template #preview><Page /></template>
  </ArtifactPanel>
</template>
