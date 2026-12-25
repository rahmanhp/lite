<script setup lang="ts">
import { watch } from "vue";
import { useCommand } from "./command";

/** The bare search field of a Command or a Combobox. */

const { modelValue, expanded = true } = defineProps<{ modelValue?: string; expanded?: boolean }>();
const emit = defineEmits<{ "update:modelValue": [query: string] }>();

const { query, active, inputId, listId } = useCommand();
watch(
  () => modelValue,
  (next) => {
    if (next !== undefined) query.value = next;
  },
  { immediate: true },
);

function onInput(event: Event) {
  const text = (event.target as HTMLInputElement).value;
  if (modelValue === undefined) query.value = text;
  emit("update:modelValue", text);
}
</script>

<template>
  <input
    :id="inputId"
    type="text"
    role="combobox"
    autocomplete="off"
    autocorrect="off"
    :spellcheck="false"
    aria-autocomplete="list"
    :aria-expanded="expanded"
    :aria-controls="expanded ? listId : undefined"
    :aria-activedescendant="expanded ? active : undefined"
    :value="query"
    @input="onInput"
  />
</template>
