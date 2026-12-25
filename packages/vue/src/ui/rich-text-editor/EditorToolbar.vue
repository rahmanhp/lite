<script setup lang="ts">
import {
  CodeStrokeIcon,
  ListBulletStrokeIcon,
  ListNumbersStrokeIcon,
  QuotesLeftStrokeIcon,
  RedoStrokeIcon,
  TextBoldStrokeIcon,
  TextH2StrokeIcon,
  TextH3StrokeIcon,
  TextItalicStrokeIcon,
  TextStrikeStrokeIcon,
  TextUnderlineStrokeIcon,
  UndoStrokeIcon,
} from "@liteds/icons-vue";
import type { Editor } from "@tiptap/vue-3";
import { ToolbarRoot, ToolbarSeparator } from "reka-ui";
import { computed } from "vue";
import { TooltipProvider } from "../tooltip";
import LinkTool from "./LinkTool.vue";
import { type Icon, type Labels } from "./rich-text-editor";
import Tool from "./Tool.vue";

const {
  editor,
  disabled,
  labels: l,
} = defineProps<{
  editor: Editor | undefined;
  disabled: boolean;
  labels: Labels;
}>();

const active = computed(
  () =>
    editor && {
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      strike: editor.isActive("strike"),
      code: editor.isActive("code"),
      heading2: editor.isActive("heading", { level: 2 }),
      heading3: editor.isActive("heading", { level: 3 }),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      blockquote: editor.isActive("blockquote"),
      link: editor.isActive("link"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    },
);
const run = () => editor?.chain().focus();
type Toggle = { name: Exclude<keyof NonNullable<typeof active.value>, "canUndo" | "canRedo">; Icon: Icon; press: () => void };
const toggles: (Toggle | null)[] = [
  { name: "heading2", Icon: TextH2StrokeIcon, press: () => run()?.toggleHeading({ level: 2 }).run() },
  { name: "heading3", Icon: TextH3StrokeIcon, press: () => run()?.toggleHeading({ level: 3 }).run() },
  null,
  { name: "bold", Icon: TextBoldStrokeIcon, press: () => run()?.toggleBold().run() },
  { name: "italic", Icon: TextItalicStrokeIcon, press: () => run()?.toggleItalic().run() },
  { name: "underline", Icon: TextUnderlineStrokeIcon, press: () => run()?.toggleUnderline().run() },
  { name: "strike", Icon: TextStrikeStrokeIcon, press: () => run()?.toggleStrike().run() },
  null,
  { name: "bulletList", Icon: ListBulletStrokeIcon, press: () => run()?.toggleBulletList().run() },
  { name: "orderedList", Icon: ListNumbersStrokeIcon, press: () => run()?.toggleOrderedList().run() },
  { name: "blockquote", Icon: QuotesLeftStrokeIcon, press: () => run()?.toggleBlockquote().run() },
  { name: "code", Icon: CodeStrokeIcon, press: () => run()?.toggleCode().run() },
];
</script>

<template>
  <TooltipProvider>
    <ToolbarRoot :aria-label="l.toolbar" class="flex flex-wrap items-center gap-0.5 border-b border-line p-1">
      <template v-for="(toggle, i) in toggles" :key="toggle ? toggle.name : i">
        <Tool
          v-if="toggle"
          :label="l[toggle.name]"
          :pressed="active?.[toggle.name] ?? false"
          :disabled="disabled || !editor"
          @click="toggle.press"
        >
          <component :is="toggle.Icon" />
        </Tool>
        <ToolbarSeparator v-else aria-orientation="vertical" class="mx-1 h-5 w-px bg-line" />
      </template>
      <LinkTool :editor="editor" :pressed="active?.link ?? false" :disabled="disabled || !editor" :labels="l" />
      <ToolbarSeparator aria-orientation="vertical" class="mx-1 h-5 w-px bg-line" />
      <Tool :label="l.undo" :disabled="disabled || !active?.canUndo" @click="run()?.undo().run()">
        <UndoStrokeIcon />
      </Tool>
      <Tool :label="l.redo" :disabled="disabled || !active?.canRedo" @click="run()?.redo().run()">
        <RedoStrokeIcon />
      </Tool>
    </ToolbarRoot>
  </TooltipProvider>
</template>
