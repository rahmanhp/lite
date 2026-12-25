<script setup lang="ts">
import { Handle, Position } from "@vue-flow/core";
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import { StatusMark } from "../status-mark";
import type { WorkflowStep } from "./workflow-canvas";

const { step, down, chosen } = defineProps<{
  step: WorkflowStep;
  down: boolean;
  chosen: boolean;
}>();

const status = computed(() => step.status ?? "pending");
const handle = "size-2 rounded-full border border-line-strong bg-bg";
</script>

<template>
  <div
    :data-status="status"
    :class="
      cn(
        'flex size-full items-center gap-2.5 rounded-lg border bg-bg px-3 text-left shadow-sm transition-[border-color,box-shadow]',
        chosen
          ? 'border-ring ring-1 ring-ring'
          : {
              pending: 'border-line',
              running: 'border-link',
              waiting: 'border-warning',
              done: 'border-line',
              error: 'border-danger',
              skipped: 'border-line',
            }[status],
      )
    "
  >
    <Handle type="target" :position="down ? Position.Top : Position.Left" :connectable="false" :class="handle" />
    <span v-if="step.icon" class="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-4">
      <RenderNode :node="step.icon" />
    </span>
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="truncate text-small font-medium text-fg">{{ step.title }}</span>
      <span v-if="step.details" :class="cn('truncate text-caption', status === 'error' ? 'text-danger' : 'text-fg-muted')">
        {{ step.details }}
      </span>
    </span>
    <StatusMark :status="status" :class="cn(status === 'pending' && 'text-line-strong')" />
    <Handle type="source" :position="down ? Position.Bottom : Position.Right" :connectable="false" :class="handle" />
  </div>
</template>
