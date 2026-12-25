<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { CollapsibleContent, CollapsibleRoot, type CollapsibleRootProps, CollapsibleTrigger } from "reka-ui";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import { StatusMark } from "../status-mark";
import { LABELS, type TaskItem } from "./task-list";

/**
 * The work of an agent as a checklist that updates while it runs. The header holds the count and a thin bar, and
 * closes the list to one line with the task that runs now. A finished task gets a drawn check and a line through it.
 */

interface Props extends /* @vue-ignore */ CollapsibleRootProps {
  class?: HTMLAttributes["class"];
  defaultOpen?: boolean;
  title?: string;
  tasks: TaskItem[];
  labels?: Partial<typeof LABELS>;
}
const { class: className, defaultOpen = true, title, tasks, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const done = computed(() => tasks.filter((task) => task.status === "done" || task.status === "skipped").length);
const now = computed(() => tasks.find((task) => task.status === "running") ?? tasks.find((task) => task.status === "waiting"));
const failed = computed(() => tasks.some((task) => task.status === "error"));
</script>

<template>
  <CollapsibleRoot
    data-slot="task-list"
    :default-open="defaultOpen"
    :class="cn('group/tasks w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <CollapsibleTrigger
      class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2"
    >
      <span class="shrink-0 text-small font-medium text-fg">{{ title ?? l.title }}</span>
      <span class="min-w-0 flex-1 truncate text-caption text-fg-muted">
        <span class="animate-fade-in group-data-[state=open]/tasks:hidden">{{ now?.title }}</span>
      </span>
      <span aria-hidden="true" class="shrink-0 text-caption text-fg-muted tabular-nums">{{ l.count(done, tasks.length) }}</span>
      <span class="sr-only">{{ l.progress(done, tasks.length) }}</span>
      <ChevronDownStrokeIcon
        aria-hidden="true"
        class="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]/tasks:rotate-180"
      />
    </CollapsibleTrigger>
    <span aria-hidden="true" class="block h-0.5 bg-line">
      <span
        :class="
          cn(
            'block h-full transition-[width,background-color] duration-(--duration-slower)',
            failed ? 'bg-danger' : done === tasks.length ? 'bg-success' : 'bg-primary',
          )
        "
        :style="{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }"
      ></span>
    </span>
    <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
      <ul role="list" class="flex flex-col p-2">
        <li
          v-for="{ id, title: name, status = 'pending', details } in tasks"
          :key="id"
          :data-status="status"
          :class="cn('flex animate-message-in gap-3 rounded-md px-2 py-1.5 transition-colors', status === 'running' && 'bg-surface')"
        >
          <StatusMark :status="status" :label="l.status[status]" />
          <span class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              :class="
                cn(
                  'w-fit bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat text-small transition-[background-size,color] duration-(--duration-slower)',
                  // The line is a background, so it can be drawn from left to right, also over two lines of text.
                  '[background-position:0_55%]',
                  status === 'done' ? 'bg-size-[100%_1px] text-fg-muted' : 'bg-size-[0%_1px]',
                  status === 'running' ? 'font-medium text-fg' : status !== 'done' && 'text-fg',
                  status === 'skipped' && 'text-fg-muted',
                )
              "
            >
              {{ name }}
            </span>
            <span v-if="details" :class="cn('text-caption', status === 'error' ? 'text-danger' : 'text-fg-muted')">
              <RenderNode :node="details" />
            </span>
          </span>
        </li>
      </ul>
    </CollapsibleContent>
    <!-- One short line per change, instead of the whole list. -->
    <span role="status" class="sr-only">{{ l.progress(done, tasks.length) }}</span>
  </CollapsibleRoot>
</template>
