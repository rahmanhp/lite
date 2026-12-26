<script setup lang="ts">
import type { HTMLAttributes, VNodeChild } from "vue";
import { RenderNode } from "@/components/ui/render-node";
import { cn } from "@/lib/cn";

const {
  icon,
  title,
  text,
  time,
  class: className,
} = defineProps<{
  icon?: VNodeChild;
  title: string;
  text: string;
  time?: string;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <div :class="cn('flex items-center gap-3 rounded-lg border border-line bg-bg p-3 text-left shadow-sm', className)">
    <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-5">
      <slot name="icon"><RenderNode :node="icon" /></slot>
    </span>
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="truncate text-small font-medium text-fg">{{ title }}</span>
      <span class="truncate text-caption text-fg-muted">{{ text }}</span>
    </span>
    <span v-if="time" class="shrink-0 self-start text-caption text-fg-muted">{{ time }}</span>
  </div>
</template>
