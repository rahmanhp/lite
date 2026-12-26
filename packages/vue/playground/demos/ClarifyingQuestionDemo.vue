<script setup lang="ts">
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
import { chatDemo as c } from "@/content/chat-demo";

const { multiple = false } = defineProps<{
  multiple?: boolean;
}>();

const { question, answers, questionSeveral, answersSeveral } = c.clarifying;
</script>

<template>
  <ClarifyingQuestion
    :question="multiple ? questionSeveral : question"
    :answers="[...(multiple ? answersSeveral : answers)]"
    :multiple="multiple"
    @skip="undefined"
  />
</template>
