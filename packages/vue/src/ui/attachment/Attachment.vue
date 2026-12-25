<script setup lang="ts">
import {
  ArrowClockwiseStrokeIcon,
  CancelStrokeIcon,
  FileTextStrokeIcon,
  ImageStrokeIcon,
  WarningCircleStrokeIcon,
} from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, watch } from "vue";
import { cn } from "@/lib/cn";
import { Spinner } from "../spinner";
import { type AttachmentStatus, formatSize, IMAGES, LABELS } from "./attachment";

/**
 * Figma `Web / Attachment`: a file or an image that goes with a message. 240px, radius lg, a 40px preview, then the
 * name and one line with the type and size or the state of the upload.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** File name. A long one is cut in the middle, so the extension stays visible. */
  name: string;
  /** The kind of file in words, such as "PDF". Taken from the extension when left out. */
  type?: string;
  /** Size in bytes, shown as KB or MB. */
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Shows Remove when set. Leave it out once the message is sent. */
  onRemove?: () => void;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, name, type, size, src, status = "ready", progress, onRemove, onRetry, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const image = computed(() => Boolean(src) || IMAGES.test(name));
const dot = computed(() => name.lastIndexOf("."));
// The part that always stays visible: the extension and the two characters before it.
const cut = computed(() => (dot.value > 0 ? Math.max(0, dot.value - 2) : name.length));
const kind = computed(() => type ?? (image.value ? l.value.image : dot.value > 0 ? name.slice(dot.value + 1).toUpperCase() : undefined));
const failed = computed(() => status === "error");
const details = computed(() =>
  failed.value
    ? l.value.error
    : status === "uploading"
      ? l.value.uploading(progress)
      : [kind.value, size === undefined ? undefined : formatSize(size)].filter(Boolean).join(" · "),
);

// Only an upload that was seen here is announced when it ends, not every file of an old message.
const uploaded = ref(false);
watch(
  () => status,
  (now) => {
    if (now === "uploading") uploaded.value = true;
  },
  { immediate: true },
);
const news = computed(() =>
  failed.value ? `${name}, ${l.value.error}` : status === "ready" && uploaded.value ? l.value.uploaded(name) : "",
);
const button =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3.5";
</script>

<template>
  <div
    data-slot="attachment"
    :data-status="status"
    role="group"
    :aria-label="[name, details].filter(Boolean).join(', ')"
    :class="
      cn(
        'flex w-60 max-w-full animate-spring-in items-center gap-2.5 rounded-lg border bg-bg p-2',
        failed ? 'border-danger' : 'border-line',
        className,
      )
    "
  >
    <span
      aria-hidden="true"
      :class="
        cn(
          'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md [&_svg]:size-5',
          failed ? 'bg-danger-subtle text-danger' : image && status === 'ready' ? 'bg-primary-subtle text-link' : 'bg-muted text-fg-muted',
        )
      "
    >
      <Spinner v-if="status === 'uploading'" :size="20" class="[&_circle]:stroke-line-strong" />
      <WarningCircleStrokeIcon v-else-if="failed" />
      <img v-else-if="src" :src="src" alt="" class="size-full object-cover" />
      <ImageStrokeIcon v-else-if="image" />
      <FileTextStrokeIcon v-else />
    </span>
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span :title="name" class="flex text-small font-medium text-fg">
        <span class="truncate">{{ name.slice(0, cut) }}</span>
        <span class="shrink-0">{{ name.slice(cut) }}</span>
      </span>
      <span v-if="details" :class="cn('truncate text-caption', failed ? 'text-danger' : 'text-fg-muted')">{{ details }}</span>
    </span>
    <button v-if="failed && onRetry" type="button" :aria-label="l.retry(name)" @click="onRetry" :class="button">
      <ArrowClockwiseStrokeIcon aria-hidden="true" />
    </button>
    <button v-if="onRemove" type="button" data-slot="attachment-remove" :aria-label="l.remove(name)" @click="onRemove" :class="button">
      <CancelStrokeIcon aria-hidden="true" />
    </button>
    <span role="status" class="sr-only">{{ news }}</span>
  </div>
</template>
