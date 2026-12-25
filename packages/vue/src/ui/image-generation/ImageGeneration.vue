<script setup lang="ts">
import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, DownloadSimpleStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { type GeneratedImage, LABELS } from "./image-generation";
import Picture from "./Picture.vue";

/**
 * Images while they are made and after. The room for each one is there from the start, so nothing jumps; a field of
 * dots moves while it waits, then the picture comes up from a blur. One image, or two to four to choose from.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  images: GeneratedImage[];
  /** What people asked for, shown under the images. */
  prompt?: string;
  /** Width by height. */
  ratio?: "1/1" | "4/3" | "3/4" | "16/9" | "9/16";
  /** Id of the chosen image. */
  modelValue?: string;
  /** Makes the finished images buttons, to choose one to go on with. */
  "onUpdate:modelValue"?: (id: string) => void;
  /** Shows Download on every finished image. */
  onDownload?: (image: GeneratedImage) => void;
  /** Shows Try again on an image that failed. */
  onRetry?: (image: GeneratedImage) => void;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  images,
  prompt,
  ratio = "1/1",
  modelValue: value,
  "onUpdate:modelValue": onValueChange,
  onDownload,
  onRetry,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const done = computed(() => images.filter((image) => (image.status ?? "done") === "done").length);
const busy = computed(() => images.some((image) => image.status === "waiting" || image.status === "creating"));
</script>

<template>
  <figure
    data-slot="image-generation"
    :aria-label="prompt ?? l.images"
    :aria-busy="busy || undefined"
    :class="cn('flex w-full flex-col gap-3 text-left', className)"
  >
    <ul role="list" :class="cn('grid gap-2', images.length > 1 && 'grid-cols-2')">
      <li
        v-for="image in images"
        :key="image.id"
        :data-status="image.status ?? 'done'"
        :style="{ aspectRatio: ratio }"
        :class="
          cn(
            'group relative overflow-hidden rounded-lg bg-muted transition-shadow',
            value === image.id && 'ring-2 ring-ring ring-offset-2 ring-offset-bg',
          )
        "
      >
        <span
          v-if="(image.status ?? 'done') === 'waiting' || (image.status ?? 'done') === 'creating'"
          aria-hidden="true"
          class="absolute inset-0 animate-dots bg-dots"
        ></span>
        <Picture
          v-if="(image.status ?? 'done') !== 'error'"
          :image="image"
          :waiting="(image.status ?? 'done') === 'waiting' || (image.status ?? 'done') === 'creating'"
        />
        <span
          v-if="(image.status ?? 'done') === 'waiting' || (image.status ?? 'done') === 'creating'"
          class="absolute bottom-2 left-2 rounded-full bg-bg px-2 py-0.5 text-caption font-medium text-fg tabular-nums shadow-sm"
          >{{ (image.status ?? "done") === "waiting" ? l.waiting : l.creating(image.progress) }}</span
        >
        <span
          v-if="(image.status ?? 'done') === 'error'"
          class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-3 text-center"
        >
          <span class="flex flex-col items-center gap-1.5 text-caption text-danger">
            <WarningCircleStrokeIcon aria-hidden="true" class="size-5" />{{ l.error }}</span
          >
          <Button v-if="onRetry" size="sm" variant="secondary" @click="onRetry(image)">
            <ArrowClockwiseStrokeIcon aria-hidden="true" />{{ l.retry }}</Button
          >
        </span>
        <button
          v-if="(image.status ?? 'done') === 'done' && onValueChange"
          type="button"
          :aria-pressed="value === image.id"
          :aria-label="l.select(image.alt)"
          @click="onValueChange(image.id)"
          class="absolute inset-0 cursor-pointer rounded-lg focus-visible:-outline-offset-2"
        >
          <span
            v-if="value === image.id"
            class="absolute top-2 left-2 flex size-6 animate-spring-in items-center justify-center rounded-full bg-primary text-primary-fg"
          >
            <CheckStrokeIcon aria-hidden="true" class="size-3.5" />
          </span>
        </button>
        <IconButton
          v-if="(image.status ?? 'done') === 'done' && onDownload"
          size="sm"
          variant="secondary"
          :aria-label="l.download(image.alt)"
          @click="onDownload(image)"
          class="absolute top-2 right-2 border-transparent opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <DownloadSimpleStrokeIcon />
        </IconButton>
      </li>
    </ul>
    <figcaption v-if="prompt" class="text-caption text-fg-muted">{{ prompt }}</figcaption>
    <span role="status" class="sr-only">{{ busy ? l.creating() : done > 0 ? l.ready(done) : "" }}</span>
  </figure>
</template>
