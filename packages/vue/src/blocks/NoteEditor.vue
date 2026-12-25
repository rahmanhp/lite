<script setup lang="ts">
import { PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { InlineEdit } from "@/components/ui/inline-edit";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view";

type Note = { id: string; folder: string; title: string; html: string };

/** Example content: replace it with your own. */
const content = {
  notes: "Notes",
  add: "New note",
  untitled: "Untitled",
  name: "Title",
  text: "Text of the note",
  placeholder: "Write something",
  saving: "Saving",
  saved: "Saved",
  folders: [
    { id: "team", label: "Team" },
    { id: "own", label: "Only you" },
  ],
  start: [
    {
      id: "kickoff",
      folder: "team",
      title: "Kickoff, spring campaign",
      html: "<p>Goal: <strong>500 new sign-ups</strong> before the end of March.</p><ul><li><p>Dina writes the page</p></li><li><p>Bima plans the letters</p></li><li><p>Nadia sets up the numbers</p></li></ul><p>We meet again on Thursday.</p>",
    },
    { id: "retro", folder: "team", title: "What went well", html: "<p>The checklist saved us a day.</p>" },
    { id: "ideas", folder: "own", title: "Ideas for later", html: "<p>A page that shows every change of the year.</p>" },
  ] as Note[],
};

/** Notes in folders beside the open one. The title is edited in place, and saving happens by itself. */

const notes = shallowRef(content.start);
const open = ref(content.start[0].id);
const saving = ref(false);
const note = computed(() => notes.value.find((one) => one.id === open.value) ?? notes.value[0]);

// The example only waits. Send the note to your server here, a moment after people stop typing.
watchPostEffect((onCleanup) => {
  if (!saving.value) return;
  const timer = setTimeout(() => (saving.value = false), 900);
  onCleanup(() => clearTimeout(timer));
});

const change = (part: Partial<Note>) => {
  notes.value = notes.value.map((one) => (one.id === note.value.id ? { ...one, ...part } : one));
  saving.value = true;
};
const tree = computed<TreeViewItem[]>(() =>
  content.folders.map((folder) => ({
    ...folder,
    children: notes.value.filter((one) => one.folder === folder.id).map((one) => ({ id: one.id, label: one.title || content.untitled })),
  })),
);

function onButtonClick() {
  const id = `note-${notes.value.length}`;
  notes.value = [...notes.value, { id, folder: "own", title: "", html: "" }];
  open.value = id;
}
</script>

<template>
  <div class="w-full @container">
    <div class="grid overflow-hidden rounded-lg border border-line bg-bg @min-[34rem]:grid-cols-[13rem_1fr]">
      <div class="flex flex-col gap-2 border-b border-line bg-surface p-3 @min-[34rem]:border-r @min-[34rem]:border-b-0">
        <h2 class="px-2 text-small font-semibold">{{ content.notes }}</h2>
        <TreeView
          :aria-label="content.notes"
          :items="tree"
          :model-value="open"
          :default-expanded="content.folders.map((folder) => folder.id)"
          @update:model-value="notes.some((one) => one.id === $event) && (open = $event)"
        />
        <Button size="sm" variant="ghost" class="self-start" @click="onButtonClick">
          <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button
        >
      </div>
      <div class="flex min-w-0 flex-col gap-3 p-4">
        <div class="flex items-start justify-between gap-3">
          <h3 class="min-w-0 flex-1 text-h5 font-semibold">
            <InlineEdit
              :key="note.id"
              :label="content.name"
              :value="note.title"
              :placeholder="content.untitled"
              @save="change({ title: $event })"
            />
          </h3>
          <StatusIndicator
            role="status"
            size="sm"
            :tone="saving ? 'info' : 'success'"
            :pulse="saving"
            class="mt-2 shrink-0 text-fg-muted"
            >{{ saving ? content.saving : content.saved }}</StatusIndicator
          >
        </div>
        <RichTextEditor
          :key="note.id"
          :aria-label="content.text"
          :placeholder="content.placeholder"
          :default-value="note.html"
          @update:model-value="change({ html: $event })"
        />
      </div>
    </div>
  </div>
</template>
