<script setup lang="ts">
import { LinkSimpleStrokeIcon } from "@liteds/icons-vue";
import type { Editor } from "@tiptap/vue-3";
import { ToolbarButton } from "reka-ui";
import { ref } from "vue";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { Input } from "../input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { type Labels, readLink, toolStyle } from "./rich-text-editor";

/** The link button and its small form: the address, Apply, and Remove when there is a link. */

const {
  editor,
  pressed,
  disabled,
  labels: l,
} = defineProps<{
  editor: Editor | undefined;
  pressed: boolean;
  disabled: boolean;
  labels: Labels;
}>();

const open = ref(false);
const address = ref("");
const apply = (next: string) => {
  const chain = editor?.chain().focus().extendMarkRange("link");
  const link = readLink(next);
  if (!chain || !editor) return;
  if (link === "") chain.unsetLink().run();
  // With nothing selected, the address itself becomes the text.
  else if (editor.state.selection.empty && !pressed)
    chain.insertContent({ type: "text", text: next.trim(), marks: [{ type: "link", attrs: { href: link } }] }).run();
  else chain.setLink({ href: link }).run();
  open.value = false;
};

function onPopoverUpdateOpen(next: boolean) {
  if (next) address.value = (editor?.getAttributes("link").href as string | undefined) ?? "";
  open.value = next;
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  event.stopPropagation();
  apply(address.value);
}
</script>

<template>
  <Popover :open="open" @update:open="onPopoverUpdateOpen">
    <ToolbarButton as-child>
      <PopoverTrigger as-child>
        <IconButton size="sm" :aria-label="l.link" :title="l.link" :disabled="disabled" :class="toolStyle(pressed)">
          <LinkSimpleStrokeIcon />
        </IconButton>
      </PopoverTrigger>
    </ToolbarButton>
    <PopoverContent :aria-label="l.link" :collision-padding="16" @close-auto-focus="$event.preventDefault()" class="w-72">
      <!-- Not a form: the editor is often inside one, and forms can't be nested. -->
      <Input v-model="address" :aria-label="l.address" placeholder="https://" inputmode="url" @keydown="onInputKeydown" />
      <div class="flex justify-end gap-2">
        <Button v-if="pressed" size="sm" variant="ghost" @click="apply('')">{{ l.removeLink }}</Button>
        <Button size="sm" :disabled="readLink(address) === ''" @click="apply(address)">{{ l.apply }}</Button>
      </div>
    </PopoverContent>
  </Popover>
</template>
