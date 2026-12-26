<script setup lang="ts">
import { vFocus } from "@/lib/focus";
import { ref } from "vue";
import { Button } from "../button";
import { MentionInput } from "../mention-input";
import type { PickablePerson } from "../people-picker";
import { LABELS } from "./comment-thread";

const { text, people, l, onCancel } = defineProps<{
  text: string;
  people: PickablePerson[];
  l: typeof LABELS;
  onCancel: () => void;
}>();
const emit = defineEmits<{
  save: [text: string];
}>();

const draft = ref(text);

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  if (draft.value.trim()) emit("save", draft.value.trim());
}

function onFormKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && !event.defaultPrevented) onCancel();
}
</script>

<template>
  <form v-focus @submit="onFormSubmit" @keydown="onFormKeydown" class="flex flex-col gap-2">
    <MentionInput v-model="draft" :aria-label="l.editField" :rows="2" :people="people" />
    <div class="flex justify-end gap-2">
      <Button size="sm" variant="ghost" @click="onCancel">{{ l.cancel }}</Button>
      <Button type="submit" size="sm" :disabled="!draft.trim()">{{ l.save }}</Button>
    </div>
  </form>
</template>
