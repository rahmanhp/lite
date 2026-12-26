<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { VoiceInput } from "@/components/ui/voice-input";
import { agentDemo as c } from "@/content/agent-demo";
import { useSpeech } from "./live-agents";

const { status: initial = "idle" } = defineProps<{
  status?: "error" | "listening" | "idle" | "processing";
}>();

const status = ref<"error" | "listening" | "idle" | "processing">(initial);
const result = ref("");
const level = useSpeech(() => status.value === "listening");
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

function onVoiceInputStart() {
  result.value = "";
  status.value = "listening";
}

function onVoiceInputFinish() {
  status.value = "processing";
  timer = setTimeout(() => {
    status.value = "idle";
    result.value = c.voice.result;
  }, 1400);
}
</script>

<template>
  <div class="flex w-full max-w-100 flex-col items-center gap-4">
    <VoiceInput
      class="justify-center"
      :status="status"
      :level="level"
      @start="onVoiceInputStart"
      @cancel="status = 'idle'"
      @finish="onVoiceInputFinish"
    />
    <p role="status" class="min-h-5 text-small text-fg-muted">
      <template v-if="result">
        {{ c.voice.said }}
        <span class="text-fg">{{ result }}</span>
      </template>
    </p>
  </div>
</template>
