<script setup lang="ts">
import {
  CancelStrokeIcon,
  ChevronLeftStrokeIcon,
  ChevronRightStrokeIcon,
  MagnifyingMinusStrokeIcon,
  MagnifyingPlusStrokeIcon,
} from "@liteds/icons-vue";
import { DialogClose, DialogContent, type DialogContentProps, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { computed, ref, shallowRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "../icon-button";
import { fill } from "../input-utils";
import { LABELS, type LightboxImage, SWIPE } from "./lightbox";

/**
 * Pictures over the whole window. The arrow keys or a swipe turn to the next one, a double press zooms in, and Escape
 * goes back to the page.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DialogContentProps {
  images: readonly LightboxImage[];
  /** The picture that is open, or null when the viewer is closed. */
  index: number | null;
  /** The strip of small pictures at the bottom. */
  thumbnails?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { images, index, thumbnails = true, labels } = defineProps<Props>();
const emit = defineEmits<{
  "update:index": [index: number | null];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const zoom = ref(false);
// Where the zoomed picture sits, in pixels from the middle, and how far a swipe has gone.
const offset = shallowRef({ x: 0, y: 0 });
const dragging = ref(false);
let start = { x: 0, y: 0, from: { x: 0, y: 0 } };
let opener: HTMLElement | null = null;
// The last picture stays while the viewer fades out.
const last = ref(index ?? 0);
watch(
  () => index,
  (now) => {
    if (now !== null) last.value = now;
  },
);
const at = computed(() => Math.min(index ?? last.value, images.length - 1));
const image = computed(() => images[at.value]);
const many = computed(() => images.length > 1);

const reset = () => {
  zoom.value = false;
  offset.value = { x: 0, y: 0 };
};
const show = (next: number) => {
  reset();
  emit("update:index", (next + images.length) % images.length);
};
const toggleZoom = () => {
  offset.value = { x: 0, y: 0 };
  zoom.value = !zoom.value;
};
const close = () => {
  reset();
  emit("update:index", null);
};

const onKeyDown = (event: KeyboardEvent) => {
  if (many.value && event.key === "ArrowRight") show(at.value + 1);
  else if (many.value && event.key === "ArrowLeft") show(at.value - 1);
  else if (event.key === "+" || event.key === "=") zoom.value = true;
  else if (event.key === "-") reset();
};
const onPointerDown = (event: PointerEvent) => {
  if (event.button !== 0) return;
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  start = { x: event.clientX, y: event.clientY, from: offset.value };
  dragging.value = true;
};
const onPointerMove = (event: PointerEvent) => {
  if (!dragging.value) return;
  const { x, y, from } = start;
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const limit = (value: number, size: number) => Math.max(-size / 2, Math.min(size / 2, value));
  if (zoom.value) offset.value = { x: limit(from.x + event.clientX - x, box.width), y: limit(from.y + event.clientY - y, box.height) };
  else if (many.value) offset.value = { x: event.clientX - x, y: 0 };
};
const onPointerUp = () => {
  if (!dragging.value) return;
  dragging.value = false;
  if (zoom.value) return;
  if (offset.value.x > SWIPE) show(at.value - 1);
  else if (offset.value.x < -SWIPE) show(at.value + 1);
  else offset.value = { x: 0, y: 0 };
};
const arrow = cn(
  iconButtonVariants({ variant: "secondary", size: "lg" }),
  "absolute top-1/2 z-10 -translate-y-1/2 rounded-full shadow-md max-sm:hidden",
);

function onDialogContentOpenAutoFocus() {
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
}

function onDialogContentCloseAutoFocus(event: Event) {
  event.preventDefault();
  opener?.focus();
}
</script>

<template>
  <DialogRoot v-if="!!image" :open="index !== null" @update:open="!$event && close()">
    <DialogPortal>
      <DialogContent
        data-slot="lightbox"
        :aria-describedby="undefined"
        @keydown="onKeyDown"
        @open-auto-focus="onDialogContentOpenAutoFocus"
        @close-auto-focus="onDialogContentCloseAutoFocus"
        class="fixed inset-0 z-50 flex flex-col bg-bg text-fg outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
        v-bind="$attrs"
      >
        <div class="flex h-14 shrink-0 items-center gap-1 px-3 sm:px-4">
          <DialogTitle class="sr-only">{{ l.viewer }}</DialogTitle>
          <p aria-live="polite" class="flex-1 text-small text-fg-muted tabular-nums">
            <template v-if="many">{{ fill(l.counter, { index: at + 1, total: images.length }) }}</template>
            <span class="sr-only">{{ image.alt }}</span>
          </p>
          <button
            type="button"
            :aria-label="zoom ? l.zoomOut : l.zoomIn"
            @click="toggleZoom"
            :class="iconButtonVariants({ variant: 'ghost' })"
          >
            <MagnifyingMinusStrokeIcon v-if="zoom" aria-hidden="true" />
            <MagnifyingPlusStrokeIcon v-else aria-hidden="true" />
          </button>
          <DialogClose :aria-label="l.close" :class="iconButtonVariants({ variant: 'ghost' })">
            <CancelStrokeIcon aria-hidden="true" />
          </DialogClose>
        </div>
        <div class="relative min-h-0 flex-1 overflow-hidden">
          <button v-if="many" type="button" :aria-label="l.previous" @click="show(at - 1)" :class="cn(arrow, 'left-4')">
            <ChevronLeftStrokeIcon aria-hidden="true" />
          </button>
          <div
            :class="
              cn(
                'flex size-full touch-none items-center justify-center p-4 select-none sm:px-20',
                zoom ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
              )
            "
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp"
            @dblclick="toggleZoom"
          >
            <!-- eslint-disable-next-line @next/next/no-img-element -- a plain image, so the component works outside Next.js too -->
            <img
              :key="at"
              :src="image.src"
              :alt="image.alt"
              :draggable="false"
              :style="{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom ? 2 : 1})` }"
              :class="
                cn(
                  'max-h-full max-w-full animate-fade-in rounded-md object-contain',
                  !dragging && 'transition-transform duration-(--duration-slow) ease-out',
                )
              "
            />
          </div>
          <button v-if="many" type="button" :aria-label="l.next" @click="show(at + 1)" :class="cn(arrow, 'right-4')">
            <ChevronRightStrokeIcon aria-hidden="true" />
          </button>
        </div>
        <p v-if="image.caption" class="shrink-0 px-4 py-3 text-center text-small text-fg-muted">{{ image.caption }}</p>
        <div v-if="many && thumbnails" class="flex shrink-0 gap-2 overflow-x-auto p-4 pt-2 [justify-content:safe_center]">
          <button
            v-for="(one, i) in images"
            :key="one.src"
            type="button"
            :aria-label="fill(l.show, { index: i + 1, alt: one.alt })"
            :aria-current="i === at ? 'true' : undefined"
            @click="show(i)"
            :class="
              cn(
                'size-14 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-transparent opacity-60 transition-opacity hover:opacity-100',
                i === at && 'border-link opacity-100',
              )
            "
          >
            <!-- eslint-disable-next-line @next/next/no-img-element -- see above -->
            <img :src="one.thumbnail ?? one.src" alt="" class="size-full object-cover" />
          </button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
