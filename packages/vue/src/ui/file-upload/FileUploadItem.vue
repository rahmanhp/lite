<script setup lang="ts">
import { CancelStrokeIcon, FileStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** One file: icon, name and size, a 4px progress bar while uploading, and a remove button. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  name: string;
  /** Size or status after the name, such as "2.4 MB". */
  detail?: string;
  /** 0 to 100 while uploading; leave out when done. */
  progress?: number;
  onRemove?: () => void;
  removeLabel?: string;
}
const { class: className, name, detail, progress, onRemove, removeLabel } = defineProps<Props>();
</script>

<template>
  <div data-slot="file-upload-item" :class="cn('flex items-center gap-2.5 rounded-md border border-line px-3 py-2.5', className)">
    <FileStrokeIcon aria-hidden="true" class="size-4.5 shrink-0 text-fg-muted" />
    <div class="flex min-w-0 flex-1 flex-col gap-1.5">
      <p class="truncate text-caption font-medium text-fg">
        {{ name }}<span v-if="detail" class="font-regular text-fg-muted"> · {{ detail }}</span>
      </p>
      <div
        v-if="progress !== undefined"
        role="progressbar"
        :aria-label="name"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="Math.round(progress)"
        class="h-1 overflow-hidden rounded-full bg-muted"
      >
        <div class="h-full rounded-full bg-primary" :style="{ width: `${progress}%` }"></div>
      </div>
    </div>
    <button
      v-if="onRemove"
      type="button"
      :aria-label="removeLabel"
      @click="onRemove"
      class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg"
    >
      <CancelStrokeIcon aria-hidden="true" class="size-4" />
    </button>
  </div>
</template>
