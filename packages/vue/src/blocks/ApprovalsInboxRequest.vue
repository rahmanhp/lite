<script setup lang="ts">
import { Approval } from "@/components/ui/approval";
import { type Answer, content, type Request } from "./approvals-inbox";

/** One request: who asks, what would be sent, and the answer. */

const { request, answer } = defineProps<{ request: Request; answer?: Answer }>();
const emit = defineEmits<{ answer: [answer: Answer] }>();
</script>

<template>
  <li class="flex flex-col gap-2">
    <p class="flex items-center justify-between gap-3 text-caption text-fg-muted">
      <span class="font-medium text-fg">{{ request.agent }}</span>
      {{ request.time }}
    </p>
    <div class="flex flex-col">
      <blockquote class="rounded-t-lg border border-b-0 border-line bg-muted p-4 text-small text-fg-muted">
        {{ request.preview }}
      </blockquote>
      <Approval
        class="rounded-t-none"
        :title="request.title"
        :details="request.details"
        :allow-always="request.always"
        :status="!answer ? 'waiting' : answer === 'denied' ? 'denied' : 'approved'"
        :result="answer && content.results[answer]"
        @allow="emit('answer', $event)"
        @deny="emit('answer', 'denied')"
      />
    </div>
  </li>
</template>
