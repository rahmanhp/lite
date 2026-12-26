<script setup lang="ts">
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { inputsDemo as c } from "@/content/inputs-demo";

/** The editor brings its own library, so only the page that shows it loads it. */

const { empty = false, disabled = false } = defineProps<{
  empty?: boolean;
  disabled?: boolean;
}>();
</script>

<template>
  <div class="w-full max-w-140 text-left">
    <RichTextEditor
      :aria-label="c.editor.label"
      :placeholder="c.editor.placeholder"
      :default-value="empty ? '' : c.editor.html"
      :disabled="disabled"
    />
  </div>
</template>
