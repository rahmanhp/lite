<script setup lang="ts">
import { computed, type HTMLAttributes, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { ACTION, FULL, type SwipeRowAction } from "./swipe-row";
import SwipeActions from "./SwipeActions.vue";

/**
 * A row of a list with actions behind it: swipe to the side to see them, swipe all the way to run the outer one. The
 * actions are real buttons, so Tab reaches them and opens the row by itself.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Shown when the row goes to the right. */
  leading?: readonly SwipeRowAction[];
  /** Shown when the row goes to the left. The last one runs on a full swipe. */
  trailing?: readonly SwipeRowAction[];
  /** Whether a long swipe runs the outer action at once. */
  fullSwipe?: boolean;
}
const { class: className, leading = [], trailing = [], fullSwipe = true } = defineProps<Props>();

const root = useTemplateRef<HTMLDivElement>("root");
const x = ref(0);
const dragging = ref(false);
/** Far enough that letting go runs the outer action. */
const full = ref(false);
let press: { x: number; y: number; from: number; moved: boolean } | null = null;
let moved = false;

const room = computed(() => ({ left: leading.length * ACTION, right: trailing.length * ACTION }));
const width = () => root.value?.offsetWidth ?? 1;
const isFull = (at: number) =>
  fullSwipe &&
  (at > 0 ? room.value.left : room.value.right) > 0 &&
  Math.abs(at) > Math.max(width() * FULL, (at > 0 ? room.value.left : room.value.right) + 24);

const onPointerMove = (event: PointerEvent) => {
  const start = press;
  if (!start) return;
  const dx = event.clientX - start.x;
  if (!start.moved) {
    if (Math.abs(dx) < 8) return;
    // A finger that goes down the page scrolls it.
    if (Math.abs(event.clientY - start.y) > Math.abs(dx)) {
      press = null;
      return;
    }
    start.moved = true;
    moved = true;
    (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
    dragging.value = true;
  }
  let next = start.from + dx;
  if ((next > 0 && !leading.length) || (next < 0 && !trailing.length)) next *= 0.15;
  else if (!fullSwipe) next = Math.max(-room.value.right - 16, Math.min(room.value.left + 16, next));
  x.value = next;
  full.value = isFull(next);
};
const onPointerUp = () => {
  const start = press;
  press = null;
  if (!start?.moved) return;
  dragging.value = false;
  const run = full.value;
  full.value = false;
  if (run) {
    const action = x.value > 0 ? leading[0] : trailing[trailing.length - 1];
    x.value = 0;
    action?.onSelect();
    return;
  }
  x.value =
    x.value > room.value.left / 2 && room.value.left
      ? room.value.left
      : x.value < -room.value.right / 2 && room.value.right
        ? -room.value.right
        : 0;
};

function onDivPointerdown(event: PointerEvent) {
  if (event.button !== 0) return;
  moved = false;
  press = { x: event.clientX, y: event.clientY, from: x.value, moved: false };
}

function onDivClickCapture(event: MouseEvent) {
  if (!moved && x.value === 0) return;
  event.preventDefault();
  event.stopPropagation();
  if (!moved) x.value = 0;
  moved = false;
}
</script>

<template>
  <div
    ref="root"
    data-slot="swipe-row"
    :class="cn('relative w-full overflow-hidden bg-bg text-left', className)"
    @focusout="!($event.currentTarget as HTMLDivElement).contains($event.relatedTarget as Node | null) && (x = 0)"
    @keydown="$event.key === 'Escape' && (x = 0)"
  >
    <SwipeActions
      side="leading"
      :actions="leading"
      :shown="Math.max(0, x)"
      :room="room.left"
      :full="full"
      :dragging="dragging"
      @reveal="x = room.left"
      @close="x = 0"
    />
    <!-- A swipe is not a press on what is in the row, and a press on an open row only closes it. -->
    <div
      data-slot="swipe-row-content"
      :style="{ transform: x ? `translateX(${x}px)` : undefined }"
      @pointerdown="onDivPointerdown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @click.capture="onDivClickCapture"
      @dragstart="$event.preventDefault()"
      :class="cn('relative z-10 touch-pan-y bg-bg select-none', !dragging && 'transition-transform duration-(--duration-slow) ease-out')"
    >
      <slot />
    </div>
    <SwipeActions
      side="trailing"
      :actions="trailing"
      :shown="Math.max(0, -x)"
      :room="room.right"
      :full="full"
      :dragging="dragging"
      @reveal="x = -room.right"
      @close="x = 0"
    />
  </div>
</template>
