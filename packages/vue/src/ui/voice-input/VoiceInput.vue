<script setup lang="ts">
import { CancelStrokeIcon, CheckStrokeIcon, MicrophoneStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { Spinner } from "../spinner";
import Timer from "./Timer.vue";
import { LABELS } from "./voice-input";
import Waveform from "./Waveform.vue";

/**
 * Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and
 * Finish, then a spinner while the words are written down. Escape cancels. You start the microphone, it shows the state.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  status?: "idle" | "listening" | "processing" | "error";
  /** The microphone, from `getUserMedia`. The bars follow the voice. */
  stream?: MediaStream | null;
  /** The loudness from 0 to 1, when you measure it yourself. */
  level?: number;
  /** Stops and throws the recording away. */
  onCancel?: () => void;
  /** Stops and keeps the recording. */
  onFinish?: () => void;
  /** The line for an error. */
  error?: string;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, status = "idle", stream, level, onCancel, onFinish, error, disabled = false, labels } = defineProps<Props>();
const emit = defineEmits<{
  start: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const root = useTemplateRef<HTMLDivElement>("root");
let used = false;
const listening = computed(() => status === "listening");
const processing = computed(() => status === "processing");
const bar = computed(() => listening.value || processing.value);
// The buttons change with the state: the focus goes to Finish, and back to the microphone at the end.
watch(
  () => status,
  () => {
    if (!used) return;
    if (status === "processing") root.value?.focus({ preventScroll: true });
    else root.value?.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true });
    if (status !== "listening" && status !== "processing") used = false;
  },
  { flush: "post" },
);

function onDivKeydown(event: KeyboardEvent) {
  if (event.key !== "Escape" || !listening.value) return;
  event.stopPropagation();
  onCancel?.();
}

function onIconButtonClick() {
  used = true;
  emit("start");
}
</script>

<template>
  <div
    ref="root"
    data-slot="voice-input"
    :data-status="status"
    role="group"
    :aria-label="status === 'listening' || status === 'processing' ? l[status] : l.start"
    :tabindex="-1"
    @keydown="onDivKeydown"
    :class="cn('flex w-full items-center gap-2.5 outline-none', className)"
  >
    <div
      :class="
        cn(
          'flex h-11 shrink-0 items-center overflow-hidden rounded-full transition-[width,background-color] duration-(--duration-spring-snappy) ease-spring-snappy',
          bar ? 'w-full max-w-100 shrink bg-muted' : 'w-11',
        )
      "
    >
      <div v-if="bar" class="flex w-full min-w-0 animate-fade-in items-center gap-3 px-1.5">
        <template v-if="listening">
          <IconButton size="sm" :aria-label="l.cancel" @click="onCancel" class="rounded-full hover:bg-line">
            <CancelStrokeIcon />
          </IconButton>
          <Waveform :stream="stream" :level="level" />
          <Timer />
          <IconButton size="sm" variant="primary" data-main="" :aria-label="l.finish" @click="onFinish" class="rounded-full">
            <CheckStrokeIcon />
          </IconButton>
        </template>
        <span v-else class="flex items-center gap-2.5 px-2.5 text-small text-fg-muted">
          <Spinner :size="16" class="[&_circle]:stroke-line-strong" />
          {{ l.processing }}
        </span>
      </div>
      <IconButton
        v-else
        size="lg"
        variant="primary"
        data-main=""
        :aria-label="status === 'error' ? l.retry : l.start"
        :disabled="disabled"
        @click="onIconButtonClick"
        class="rounded-full"
      >
        <MicrophoneStrokeIcon />
      </IconButton>
    </div>
    <p v-if="status === 'error'" class="flex min-w-0 items-start gap-1.5 text-small text-danger">
      <WarningCircleStrokeIcon aria-hidden="true" class="mt-0.5 size-4 shrink-0" />
      {{ error ?? l.error }}
    </p>
    <span role="status" class="sr-only">
      {{ listening ? l.listening : processing ? l.processing : status === "error" ? (error ?? l.error) : "" }}
    </span>
  </div>
</template>
