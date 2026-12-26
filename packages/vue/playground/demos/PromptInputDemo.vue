<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import type { AttachmentStatus } from "@/components/ui/attachment";
import { ModelPicker } from "@/components/ui/model-picker";
import { type PromptFile, PromptInput } from "@/components/ui/prompt-input";
import { chatDemo as c } from "@/content/chat-demo";

/** Prompt Input on its own. Send turns into Stop for a moment, then the field is empty again. */

const {
  value: initial = "",
  files: initialFiles = [],
  writing: startWriting = false,
  placeholder,
} = defineProps<{
  value?: string;
  files?: { file: "brief" | "photo"; status?: AttachmentStatus }[];
  writing?: boolean;
  placeholder?: string;
}>();

const value = ref(initial);
const files = shallowRef<PromptFile[]>(
  initialFiles.map(({ file, status }) => ({ ...c.files[file], status, progress: status === "uploading" ? 60 : undefined })),
);
const writing = ref(startWriting);
const model = ref<string>(c.models[0].id);
const uploading = computed(() => files.value.some((file) => file.status === "uploading"));

function onPromptInputSend() {
  value.value = "";
  files.value = [];
  writing.value = true;
}
</script>

<template>
  <PromptInput
    v-model="value"
    v-model:files="files"
    :status="writing ? 'writing' : 'ready'"
    @send="onPromptInputSend"
    @stop="writing = false"
    @voice="value = c.prompt"
    :labels="placeholder ? { placeholder } : undefined"
    :message="uploading ? c.uploadHint : undefined"
    class="max-w-120"
  >
    <template #toolbar><ModelPicker v-model="model" :models="[...c.models]" /></template>
  </PromptInput>
</template>
