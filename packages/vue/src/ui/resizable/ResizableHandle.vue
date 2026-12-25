<script setup lang="ts">
import { SplitterResizeHandle } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

const { class: className, withHandle = true } = defineProps<{
  class?: HTMLAttributes["class"];
  /** Show the grip in the middle of the handle. */
  withHandle?: boolean;
}>();
</script>

<template>
  <SplitterResizeHandle
    data-slot="resizable-handle"
    :class="
      cn(
        'relative flex items-center justify-center bg-line focus-visible:-outline-offset-1 aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=vertical]:w-px',
        className,
      )
    "
  >
    <span
      v-if="withHandle"
      aria-hidden="true"
      class="z-10 block h-5 w-3 shrink-0 rounded-sm border border-line bg-surface in-aria-[orientation=horizontal]:h-3 in-aria-[orientation=horizontal]:w-5"
    ></span>
  </SplitterResizeHandle>
</template>
