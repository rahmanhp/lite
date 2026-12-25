<script setup lang="ts">
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/vue-3";
import { StarterKit } from "@tiptap/starter-kit";
import { computed, type HTMLAttributes, watch } from "vue";
import { cn } from "@/lib/cn";
import EditorToolbar from "./EditorToolbar.vue";
import { htmlOf, type Labels, LABELS, richTextStyles } from "./rich-text-editor";

/**
 * Text with headings, lists, links and emphasis, saved as HTML. The toolbar is one Tab stop; the usual shortcuts and
 * Markdown such as "- " or "## " work while people type. Clean the HTML on the server before you show it to others.
 */

const {
  modelValue: value,
  defaultValue = "",
  placeholder = "",
  disabled = false,
  ariaLabel,
  ariaLabelledby: labelledBy,
  labels,
  class: className,
} = defineProps<{
  /** HTML. An empty editor gives an empty string. */
  modelValue?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  ariaLabelledby?: string;
  labels?: Partial<Labels>;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  "update:modelValue": [html: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const editor = useEditor({
  extensions: [
    StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }),
    Placeholder.configure({ placeholder }),
  ],
  content: value ?? defaultValue,
  editable: !disabled,
  editorProps: {
    attributes: {
      role: "textbox",
      "aria-multiline": "true",
      ...(ariaLabel && { "aria-label": ariaLabel }),
      ...(labelledBy && { "aria-labelledby": labelledBy }),
      class: cn(
        richTextStyles,
        "min-h-32 px-4 py-3 outline-none [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-fg-subtle [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
      ),
    },
  },
  onUpdate: ({ editor: now }) => emit("update:modelValue", htmlOf(now)),
});

// A value from outside, such as a cleared form. What was just typed here is already in the editor.
watch(
  () => value,
  (next) => {
    const now = editor.value;
    if (now && next !== undefined && next !== htmlOf(now)) now.commands.setContent(next, { emitUpdate: false });
  },
);
watch(
  () => disabled,
  (next) => editor.value?.setEditable(!next, false),
);
</script>

<template>
  <div
    data-slot="rich-text-editor"
    :class="
      cn(
        'flex w-full flex-col rounded-md border border-line bg-bg transition-colors hover:border-line-strong has-[.ProseMirror:focus-visible]:border-link has-[.ProseMirror:focus-visible]:ring-1 has-[.ProseMirror:focus-visible]:ring-link',
        disabled && 'pointer-events-none bg-muted opacity-50',
        className,
      )
    "
  >
    <EditorToolbar :editor="editor" :disabled="disabled" :labels="l" />
    <EditorContent v-if="editor" :editor="editor" />
    <div v-else class="min-h-32"></div>
  </div>
</template>
