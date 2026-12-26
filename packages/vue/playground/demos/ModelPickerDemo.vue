<script setup lang="ts">
import { ref } from "vue";
import { ModelPicker } from "@/components/ui/model-picker";
import { chatDemo as c } from "@/content/chat-demo";

const model = ref<string>(c.models[0].id);
</script>

<template>
  <ModelPicker v-model="model" :models="[...c.models]" />
</template>
