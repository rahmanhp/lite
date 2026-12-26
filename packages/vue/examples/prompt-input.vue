<script setup lang="ts">
import { ModelPicker } from "@/components/ui/model-picker";
import { PromptInput } from "@/components/ui/prompt-input";
</script>

<template>
  <PromptInput v-model="text" v-model:files="files" :status="isWriting ? 'writing' : 'ready'" @send="send" @stop="stop">
    <template #toolbar><ModelPicker v-model="model" :models="models" /></template>
  </PromptInput>
</template>
