<script setup lang="ts">
import { UploadStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useId } from "vue";
import { cn } from "@/lib/cn";
import type { InputAttrs } from "../input-utils";

/**
 * Figma `Web / File Upload`: a dashed-feel drop area (`line-strong` border, radius lg) that also opens the file
 * picker; Drag over turns `primary-subtle` with a `link` border. Uses a real file input, so it works by keyboard.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "id" | "disabled" | "title"> {
  class?: HTMLAttributes["class"];
  id?: string;
  disabled?: boolean;
  /** Main line, such as "Drop files here or browse". */
  title?: string;
  /** Accepted types and size, such as "PNG, JPG or PDF, up to 10 MB". */
  hint?: string;
}
const { class: className, id, disabled, title, hint } = defineProps<Props>();
const emit = defineEmits<{
  files: [files: File[]];
}>();

const autoId = useId();
const inputId = computed(() => id ?? autoId);
const dragging = ref(false);

function onLabelDragover(event: DragEvent) {
  event.preventDefault();
  if (!disabled) dragging.value = true;
}

function onLabelDrop(event: DragEvent) {
  event.preventDefault();
  dragging.value = false;
  if (!disabled) emit("files", Array.from(event.dataTransfer?.files ?? []));
}

function onInputChange(event: Event) {
  emit("files", Array.from((event.target as HTMLInputElement).files ?? []));
  (event.target as HTMLInputElement).value = "";
}
</script>

<template>
  <div data-slot="file-upload" :class="cn('flex w-full flex-col gap-2', className)">
    <label
      :for="inputId"
      :data-dragging="dragging || undefined"
      @dragover="onLabelDragover"
      @dragleave="dragging = false"
      @drop="onLabelDrop"
      :class="
        cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-line-strong bg-bg px-6 py-7 text-center transition-colors hover:bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring data-[dragging]:border-link data-[dragging]:bg-primary-subtle',
          disabled && 'pointer-events-none opacity-50',
        )
      "
    >
      <span aria-hidden="true" class="flex size-10 items-center justify-center rounded-full bg-muted text-fg">
        <UploadStrokeIcon class="size-5" />
      </span>
      <span class="text-small font-medium text-fg">
        <slot name="title">{{ title }}</slot>
      </span>
      <span v-if="hint || $slots.hint" class="text-caption text-fg-muted">
        <slot name="hint">{{ hint }}</slot>
      </span>
      <input :id="inputId" type="file" :disabled="disabled" class="sr-only" @change="onInputChange" v-bind="$attrs" />
    </label>
    <slot />
  </div>
</template>
