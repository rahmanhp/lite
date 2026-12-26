<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { InlineEdit } from "@/components/ui/inline-edit";
import { inputsDemo as c } from "@/content/inputs-demo";

/** `failing` answers with an error, to show what happens to the text then. */

const { failing = false, class: className } = defineProps<{
  failing?: boolean;
  class?: HTMLAttributes["class"];
}>();

function onInlineEditSave() {
  new Promise<void>((done, fail) => setTimeout(() => (failing ? fail(new Error("demo")) : done()), 700));
}
</script>

<template>
  <InlineEdit
    :label="failing ? c.inlineEdit.failing : c.inlineEdit.label"
    :default-value="failing ? c.inlineEdit.failingValue : c.inlineEdit.value"
    :placeholder="c.inlineEdit.placeholder"
    required
    @save="onInlineEditSave"
    :class="className"
  />
</template>
