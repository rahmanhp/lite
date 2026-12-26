<script setup lang="ts">
import { MentionInput } from "@/components/ui/mention-input";

function onMentionInputUpdateModelValue(text: string, mentioned: string[]) {
  update(text, mentioned);
}
</script>

<template>
  <MentionInput
    aria-label="Comment"
    :people="[{ id: 'ayu', name: 'Ayu Pratama', detail: 'Design' }]"
    :model-value="text"
    @update:model-value="onMentionInputUpdateModelValue"
  />
</template>
