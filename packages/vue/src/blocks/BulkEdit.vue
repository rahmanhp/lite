<script setup lang="ts">
import { ArchiveStrokeIcon, CheckCircleStrokeIcon, TrashStrokeIcon } from "@liteds/icons-vue";
import { computed, shallowRef } from "vue";
import { ActionBar } from "@/components/ui/action-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

/** Example content: replace it with your own. */
const content = {
  title: "Tasks",
  all: "Select all",
  select: (name: string) => `Select ${name}`,
  done: "Mark as done",
  archive: "Archive",
  remove: "Delete",
  undo: "Undo",
  empty: "Nothing left here.",
  isDone: "Done",
  told: {
    done: (count: number) => `${count} marked as done`,
    archive: (count: number) => `${count} archived`,
    remove: (count: number) => `${count} deleted`,
  },
  tasks: [
    { id: "copy", name: "Rewrite the pricing page", team: "Marketing", done: false },
    { id: "logos", name: "Collect customer logos", team: "Marketing", done: false },
    { id: "invoice", name: "Send December invoices", team: "Finance", done: false },
    { id: "backup", name: "Test the backup", team: "Engineering", done: true },
    { id: "guide", name: "Update the welcome guide", team: "Support", done: false },
  ],
};

type Action = keyof typeof content.told;

/** A list to clean up in one go: select rows, act on all of them from the bar, and undo when it was a mistake. */

const tasks = shallowRef(content.tasks);
const selected = shallowRef<string[]>(["copy", "logos"]);
const last = shallowRef<{ text: string; tasks: typeof content.tasks } | null>(null);
const all = computed(() => tasks.value.length > 0 && selected.value.length === tasks.value.length);

const run = (action: Action) => {
  last.value = { text: content.told[action](selected.value.length), tasks: tasks.value };
  tasks.value =
    action === "done"
      ? tasks.value.map((task) => (selected.value.includes(task.id) ? { ...task, done: true } : task))
      : tasks.value.filter((task) => !selected.value.includes(task.id));
  selected.value = [];
};

function onButtonClick() {
  if (last.value) tasks.value = last.value.tasks;
  last.value = null;
}
</script>

<template>
  <div class="relative w-full max-w-180 pb-16 @container">
    <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p role="status" class="flex items-center gap-2 text-small text-fg-muted">
        {{ last?.text }}
        <Button v-if="last" size="sm" variant="ghost" @click="onButtonClick">{{ content.undo }}</Button>
      </p>
    </div>
    <p v-if="tasks.length === 0" class="mt-3 rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">
      {{ content.empty }}
    </p>
    <div v-else class="mt-3 rounded-lg border border-line bg-bg">
      <label class="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-3 text-small text-fg-muted">
        <Checkbox
          :model-value="all ? true : selected.length > 0 ? 'indeterminate' : false"
          @update:model-value="selected = all ? [] : tasks.map((task) => task.id)"
        />
        {{ content.all }}
      </label>
      <ul class="divide-y divide-line">
        <li v-for="task in tasks" :key="task.id">
          <label
            class="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-surface has-[[data-state=checked]]:bg-primary-subtle"
          >
            <Checkbox
              :aria-label="content.select(task.name)"
              :model-value="selected.includes(task.id)"
              @update:model-value="selected = $event ? [...selected, task.id] : selected.filter((id) => id !== task.id)"
            />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-small font-medium">{{ task.name }}</span>
              <span class="block text-caption text-fg-muted">{{ task.team }}</span>
            </span>
            <Badge v-if="task.done" variant="success">{{ content.isDone }}</Badge>
          </label>
        </li>
      </ul>
    </div>
    <ActionBar :count="selected.length" @clear="selected = []" position="absolute">
      <Button size="sm" variant="ghost" :aria-label="content.done" @click="run('done')">
        <CheckCircleStrokeIcon aria-hidden="true" />
        <span class="hidden @min-[34rem]:inline">{{ content.done }}</span>
      </Button>
      <Button size="sm" variant="ghost" :aria-label="content.archive" @click="run('archive')">
        <ArchiveStrokeIcon aria-hidden="true" />
        <span class="hidden @min-[34rem]:inline">{{ content.archive }}</span>
      </Button>
      <Button size="sm" variant="ghost" :aria-label="content.remove" class="text-danger" @click="run('remove')">
        <TrashStrokeIcon aria-hidden="true" />
        <span class="hidden @min-[34rem]:inline">{{ content.remove }}</span>
      </Button>
    </ActionBar>
  </div>
</template>
