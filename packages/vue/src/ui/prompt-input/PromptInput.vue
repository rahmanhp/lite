<script setup lang="ts">
import { ArrowUpStrokeIcon, MicrophoneStrokeIcon, PlusStrokeIcon, StopSolidIcon } from "@liteds/icons-vue";
import { computed, type FormHTMLAttributes, type HTMLAttributes, ref, useId, useTemplateRef, watch, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { Attachment } from "../attachment";
import { IconButton } from "../icon-button";
import { LABELS, MAX_HEIGHT, nextCount, type PromptFile } from "./prompt-input";

/**
 * Figma `Web / Prompt Input`: the field where people write to the assistant. Radius xl, `line-strong` border, a 2px
 * `ring` around the whole field on focus. Enter sends, Shift+Enter starts a new line, Escape stops a reply.
 */

interface Props extends /* @vue-ignore */ FormHTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The text. Clear it yourself once the message is really sent. */
  modelValue: string;
  files?: PromptFile[];
  /** Shows Add, and accepts dropped and pasted files. Called with the whole list after a change. */
  "onUpdate:files"?: (files: PromptFile[]) => void;
  /** Called by Try again on a file that failed. */
  onFileRetry?: (file: PromptFile) => void;
  /** File types for the picker, such as "image/*,.pdf". */
  accept?: string;
  /** `writing` turns Send into Stop. People can already type the next message. */
  status?: "ready" | "writing";
  /** Shows Voice when set. */
  onVoice?: () => void;
  /** More controls after Add, such as Model Picker or Context Meter. */
  toolbar?: string;
  /** One line under the field, such as why the message cannot be sent. */
  message?: string;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  modelValue: value,
  files = [],
  "onUpdate:files": onFilesChange,
  onFileRetry,
  accept,
  status = "ready",
  onVoice,
  toolbar,
  message,
  disabled = false,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
  send: [];
  stop: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const field = useTemplateRef<HTMLTextAreaElement>("field");
const picker = useTemplateRef<HTMLInputElement>("picker");
const list = useTemplateRef<HTMLDivElement>("list");
let removed: number | null = null;
const dragging = ref(false);
const writing = computed(() => status === "writing");
const canSend = computed(
  () =>
    !disabled && !writing.value && (value.trim() !== "" || files.length > 0) && files.every((file) => (file.status ?? "ready") === "ready"),
);

// The field grows with the text: from the height it has now to the height it needs.
watchPostEffect(() => {
  const el = field.value;
  // Read the text, so that this runs after every change of it.
  void value;
  if (!el) return;
  const from = el.offsetHeight;
  el.style.height = "auto";
  const to = Math.min(el.scrollHeight, MAX_HEIGHT);
  if (!to) return;
  el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  el.style.height = `${from}px`;
  void el.offsetHeight;
  el.style.height = `${to}px`;
});

// After Remove, the focus goes to the next file, or to the field when none is left.
watch(
  () => files.length,
  () => {
    if (removed === null) return;
    const buttons = list.value?.querySelectorAll<HTMLElement>("[data-slot=attachment-remove]");
    const next = buttons?.length ? buttons[Math.min(removed, buttons.length - 1)] : field.value;
    removed = null;
    next?.focus();
  },
  { flush: "post" },
);

const add = (picked: FileList | null) => {
  if (!picked?.length || disabled) return;
  const added = Array.from(picked, (file) => {
    return { id: `${id}${nextCount()}`, name: file.name, size: file.size, file };
  });
  onFilesChange?.([...files, ...added]);
  field.value?.focus();
};
const send = () => {
  if (!canSend.value) return;
  emit("send");
  field.value?.focus();
};
const stop = () => {
  emit("stop");
  field.value?.focus();
};
function onActionClick(event: MouseEvent) {
  if (!writing.value) return;
  // By the time the click ends this is the Send button, which would submit.
  event.preventDefault();
  stop();
}
const dropsFiles = (transfer: DataTransfer | null) => Boolean(onFilesChange) && transfer !== null && transfer.types.includes("Files");

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  send();
}

function onFormDragover(event: DragEvent) {
  if (!dropsFiles(event.dataTransfer)) return;
  event.preventDefault();
  dragging.value = !disabled;
}

function onFormDragleave(event: DragEvent) {
  if (!(event.currentTarget as HTMLFormElement).contains(event.relatedTarget as Node | null)) dragging.value = false;
}

function onFormDrop(event: DragEvent) {
  dragging.value = false;
  if (!dropsFiles(event.dataTransfer)) return;
  event.preventDefault();
  add(event.dataTransfer?.files ?? null);
}

function onDivMousedown(event: MouseEvent) {
  if (event.target !== (event.currentTarget as HTMLDivElement)) return;
  event.preventDefault();
  field.value?.focus();
}

function onTextareaKeydown(event: KeyboardEvent) {
  // While an input method is composing (Japanese, Chinese…), Enter picks a word: it must not send.
  if (event.isComposing) return;
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    send();
  } else if (event.key === "Escape" && writing.value) {
    event.preventDefault();
    stop();
  }
}

function onTextareaPaste(event: ClipboardEvent) {
  if (!onFilesChange || !event.clipboardData?.files.length) return;
  event.preventDefault();
  add(event.clipboardData.files);
}

function onInputChange(event: Event) {
  add((event.target as HTMLInputElement).files);
  (event.target as HTMLInputElement).value = "";
}
</script>

<template>
  <form
    data-slot="prompt-input"
    :data-dragging="dragging || undefined"
    @submit="onFormSubmit"
    @dragover="onFormDragover"
    @dragleave="onFormDragleave"
    @drop="onFormDrop"
    :class="cn('flex w-full flex-col gap-2', className)"
  >
    <!-- A press on the empty space around the text goes to the field, as in a real text box. -->
    <div
      @mousedown="onDivMousedown"
      :class="
        cn(
          'flex cursor-text flex-col gap-2.5 rounded-xl border border-line-strong bg-bg p-3 transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring',
          dragging && 'border-link bg-primary-subtle',
          disabled && 'cursor-not-allowed opacity-50',
        )
      "
    >
      <div v-if="files.length > 0" ref="list" class="flex cursor-default flex-wrap gap-2">
        <Attachment
          v-for="(file, i) in files"
          :key="file.id"
          :name="file.name"
          :size="file.size"
          :src="file.src"
          :status="file.status"
          :progress="file.progress"
          :on-retry="onFileRetry ? () => onFileRetry(file) : undefined"
          :on-remove="
            onFilesChange
              ? () => {
                  removed = i;
                  onFilesChange(files.filter((other) => other.id !== file.id));
                }
              : undefined
          "
        />
      </div>
      <textarea
        ref="field"
        :rows="1"
        :value="value"
        :disabled="disabled"
        :aria-label="l.field"
        :aria-describedby="message || $slots.message ? `${id}-message` : undefined"
        :placeholder="l.placeholder"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        @keydown="onTextareaKeydown"
        @paste="onTextareaPaste"
        class="block w-full resize-none bg-transparent px-1 text-small text-fg transition-[height] duration-(--duration-spring-snappy) ease-spring-snappy outline-none placeholder:text-fg-subtle"
      ></textarea>
      <div class="flex cursor-default items-center gap-1">
        <template v-if="onFilesChange">
          <IconButton size="sm" :aria-label="l.add" :disabled="disabled" class="text-fg-muted" @click="picker?.click()">
            <PlusStrokeIcon />
          </IconButton>
          <input ref="picker" type="file" multiple hidden :accept="accept" @change="onInputChange" />
        </template>
        <div class="flex min-w-0 flex-1 items-center gap-1">
          <slot name="toolbar">{{ toolbar }}</slot>
        </div>
        <IconButton v-if="onVoice" size="sm" :aria-label="l.voice" :disabled="disabled" class="text-fg-muted" @click="onVoice">
          <MicrophoneStrokeIcon />
        </IconButton>
        <!-- One button, so it keeps the focus. -->
        <IconButton
          size="sm"
          :variant="writing ? undefined : 'primary'"
          :type="writing ? 'button' : 'submit'"
          :aria-label="writing ? l.stop : l.send"
          :disabled="!writing && !canSend"
          @click="onActionClick"
          :class="
            writing
              ? 'rounded-full bg-inverse text-bg hover:bg-inverse/90'
              : 'rounded-full disabled:bg-muted disabled:text-fg-subtle disabled:opacity-100'
          "
        >
          <StopSolidIcon v-if="writing" />
          <ArrowUpStrokeIcon v-else />
        </IconButton>
      </div>
    </div>
    <p :id="`${id}-message`" role="status" class="px-1 text-caption text-fg-muted empty:hidden">
      <slot name="message">{{ message }}</slot>
    </p>
  </form>
</template>
