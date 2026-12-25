<script setup lang="ts">
import { ArrowRightStrokeIcon, CheckStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { Spinner } from "../spinner";
import { ENOUGH, HANDLE, LABELS, PAD } from "./swipe-to-confirm";

/**
 * A handle that people pull across to say yes, for a payment or an order on a phone. A light press only nudges it, so
 * nothing happens by accident. With a keyboard or a screen reader the handle is a button.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** What the swipe does, such as "Swipe to pay $24.00". */
  label: string;
  /** Return a promise to show a spinner until it settles. When it fails, the handle goes back. */
  onConfirm: () => void | Promise<unknown>;
  /** The icon on the handle. */
  icon?: string;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, label, onConfirm, icon, disabled = false, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const track = useTemplateRef<HTMLDivElement>("track");
let from: number | null = null;
const x = ref(0);
/** How much of the way is done, from 0 to 1. */
const share = ref(0);
const dragging = ref(false);
const state = ref<"idle" | "loading" | "done">("idle");
const nudge = ref(false);
const idle = computed(() => state.value === "idle" && !disabled);

const way = () => Math.max(1, (track.value?.clientWidth ?? 0) - HANDLE - PAD * 2);
const confirm = async () => {
  state.value = "loading";
  try {
    await onConfirm();
    state.value = "done";
  } catch {
    state.value = "idle";
    x.value = 0;
  }
};
const onPointerUp = () => {
  if (from === null) return;
  from = null;
  dragging.value = false;
  const far = share.value >= ENOUGH;
  share.value = 0;
  if (far) {
    x.value = way();
    void confirm();
  } else {
    nudge.value = x.value < 4;
    x.value = 0;
  }
};

const ended = computed(() => state.value !== "idle");

function onButtonPointerdown(event: PointerEvent) {
  if (!idle.value || event.button !== 0) return;
  (event.currentTarget as HTMLButtonElement).setPointerCapture?.(event.pointerId);
  from = event.clientX;
  nudge.value = false;
  dragging.value = true;
}

function onButtonPointermove(event: PointerEvent) {
  if (from === null) return;
  const next = Math.max(0, Math.min(way(), event.clientX - from));
  x.value = next;
  share.value = next / way();
}

function onButtonClick(event: MouseEvent) {
  // A press from a keyboard or a screen reader has no `detail`; one from a finger or mouse only nudges.
  if (event.detail !== 0 || !idle.value) return;
  x.value = way();
  void confirm();
}
</script>

<template>
  <div
    ref="track"
    data-slot="swipe-to-confirm"
    :data-state="state"
    :class="cn('relative h-14 w-full max-w-90 overflow-hidden rounded-full border border-line bg-muted select-none', className)"
  >
    <span
      aria-hidden="true"
      :class="
        cn(
          'absolute inset-0 flex items-center justify-center pr-6 pl-16 text-center text-small font-medium text-fg-muted transition-opacity',
          idle && !dragging && x === 0 && 'animate-shimmer bg-shimmer',
        )
      "
      :style="{ opacity: ended ? 0 : dragging ? 1 - Math.min(1, share / 0.6) : 1 }"
    >
      {{ label }}
    </span>
    <!-- The trail behind the handle. -->
    <span
      aria-hidden="true"
      :style="{ width: ended ? '100%' : `${x + HANDLE + PAD * 2}px` }"
      :class="
        cn(
          'absolute inset-y-0 left-0 flex items-center justify-center rounded-full text-small font-medium',
          !dragging && 'transition-[width,background-color] duration-(--duration-slow) ease-out',
          state === 'done' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-link',
          !ended && x === 0 && 'opacity-0',
        )
      "
    >
      <span v-if="ended" class="animate-fade-in">{{ state === "done" ? l.done : l.loading }}</span>
    </span>
    <button
      type="button"
      :aria-label="label"
      :disabled="disabled"
      :aria-disabled="ended || undefined"
      @pointerdown="onButtonPointerdown"
      @pointermove="onButtonPointermove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @click="onButtonClick"
      @animationend="nudge = false"
      :style="{ left: `${PAD + x}px` }"
      :class="
        cn(
          'absolute top-1 flex size-11.5 cursor-grab touch-none items-center justify-center rounded-full text-primary-fg shadow-sm active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5',
          !dragging && 'transition-[left,background-color] duration-(--duration-spring-snappy) ease-spring-snappy',
          state === 'done' ? 'bg-success text-bg' : 'bg-primary',
          ended && 'cursor-default active:cursor-default',
          nudge && 'animate-shake',
        )
      "
    >
      <Spinner v-if="state === 'loading'" :size="20" />
      <CheckStrokeIcon v-else-if="state === 'done'" aria-hidden="true" class="animate-spring-in" />
      <template v-else>
        <slot name="icon">
          <template v-if="icon">{{ icon }}</template>
          <ArrowRightStrokeIcon v-else aria-hidden="true" />
        </slot>
      </template>
    </button>
    <span role="status" class="sr-only">{{ state === "done" ? l.done : state === "loading" ? l.loading : "" }}</span>
  </div>
</template>
