<script setup lang="ts">
import { shallowRef } from "vue";
import { WebPreview, type WebPreviewDevice } from "@/components/ui/web-preview";
import { agentDemo as c } from "@/content/agent-demo";

const { error = false } = defineProps<{
  error?: boolean;
}>();

const device = shallowRef<WebPreviewDevice>("desktop");
</script>

<template>
  <div class="h-90 w-full">
    <WebPreview
      v-model:device="device"
      :title="c.web.title"
      :html="c.web.html"
      :address="c.web.address"
      :status="error ? 'error' : 'ready'"
    />
  </div>
</template>
