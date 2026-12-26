<script setup lang="ts">
import { ref } from "vue";
import { Approval } from "@/components/ui/approval";
import { chatDemo as c } from "@/content/chat-demo";

const answer = ref<"once" | "always" | "denied" | null>(null);
</script>

<template>
  <Approval
    :title="c.approval.title"
    :details="c.approval.details"
    :status="answer === null ? 'waiting' : answer === 'denied' ? 'denied' : 'approved'"
    :result="answer ? c.approval[answer] : undefined"
    @allow="answer = $event"
    @deny="answer = 'denied'"
  />
</template>
