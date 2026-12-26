<script setup lang="ts">
import { GlobeSimpleStrokeIcon } from "@liteds/icons-vue";
import { computed, ref } from "vue";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Button } from "@/components/ui/button";
import { agentDemo as c } from "@/content/agent-demo";

const version = ref(c.artifact.versions.length - 1);
const heading = computed(() => c.artifact.versions[version.value]);
const { text, action } = c.artifact;
</script>

<template>
  <div class="h-90 w-full max-w-160">
    <ArtifactPanel
      v-model:version="version"
      :title="c.artifact.title"
      :type="c.artifact.type"
      :versions="c.artifact.versions.length"
      @download="undefined"
      :code="`<main>\n  <h1>${heading}</h1>\n  <p>${text}</p>\n  <a href=&quot;/last&quot;>${action}</a>\n</main>`"
    >
      <template #icon><GlobeSimpleStrokeIcon /></template>
      <template #preview>
        <div class="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <p class="text-h3 text-fg">{{ heading }}</p>
          <p class="max-w-80 text-small text-fg-muted">{{ text }}</p>
          <Button class="mt-2">{{ action }}</Button>
        </div>
      </template>
    </ArtifactPanel>
  </div>
</template>
