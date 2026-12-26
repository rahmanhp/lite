<script setup lang="ts">
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
</script>

<template>
  <ClarifyingQuestion
    question="Which format do you want?"
    :answers="['Document', 'Slides', 'Spreadsheet']"
    @send="reply($event)"
    @skip="skip"
  />
</template>
