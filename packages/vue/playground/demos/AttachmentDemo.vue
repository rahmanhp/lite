<script setup lang="ts">
import { ref } from "vue";
import { Attachment, type AttachmentStatus } from "@/components/ui/attachment";
import { chatDemo as c } from "@/content/chat-demo";

const { file = "brief", status: initial = "ready" } = defineProps<{
  file?: "brief" | "photo";
  status?: AttachmentStatus;
}>();

const status = ref<"error" | "uploading" | "ready">(initial);
const shown = ref(true);
</script>

<template>
  <Attachment
    v-if="!!shown"
    :name="c.files[file].name"
    :size="c.files[file].size"
    :status="status"
    :progress="60"
    @remove="shown = false"
    @retry="status = 'uploading'"
  />
</template>
