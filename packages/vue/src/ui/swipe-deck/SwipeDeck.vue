<script setup lang="ts">
import { ArrowCounterClockwiseStrokeIcon, CancelStrokeIcon, HeartStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useId } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { fill } from "../input-utils";
import { RenderNode } from "../render-node";
import { FAR, LABELS, type SwipeCard, type SwipeSide } from "./swipe-deck";

/** One card at a time, thrown left or right to decide. The buttons and the arrow keys do the same. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  cards: SwipeCard[];
  /** Shown when all cards are gone. */
  empty?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, cards, empty, labels } = defineProps<Props>();
const emit = defineEmits<{
  swipe: [card: SwipeCard, side: SwipeSide];
  undo: [card: SwipeCard];
}>();

defineSlots<{
  empty?: () => unknown;
  /** The icons of the two buttons: a cross and a heart if left out. */
  "left-icon"?: () => unknown;
  "right-icon"?: () => unknown;
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const gone = shallowRef<{ id: string; side: SwipeSide }[]>([]);
const drag = shallowRef<{ from: number; x: number } | null>(null);
const said = ref("");
let last = { x: 0, at: 0, speed: 0 };
const left = computed(() => cards.filter((card) => !gone.value.some((item) => item.id === card.id)));
const top = computed(() => left.value[0]);
const x = computed(() => drag.value?.x ?? 0);

const swipe = (side: SwipeSide) => {
  const card = top.value;
  if (!card) return;
  const next = left.value[1];
  gone.value = [...gone.value, { id: card.id, side }];
  drag.value = null;
  said.value = `${fill(l.value.chose, { name: card.label, choice: l.value[side] })}. ${next?.label ?? l.value.done}`;
  emit("swipe", card, side);
};
const undo = () => {
  const back = cards.find((card) => card.id === gone.value[gone.value.length - 1]?.id);
  gone.value = gone.value.slice(0, -1);
  if (!back) return;
  said.value = back.label;
  emit("undo", back);
};
const hold = computed(() => ({
  onPointerdown: (event: PointerEvent) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("a, button, input")) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    last = { x: event.clientX, at: event.timeStamp, speed: 0 };
    drag.value = { from: event.clientX, x: 0 };
  },
  onPointermove: (event: PointerEvent) => {
    if (!drag.value) return;
    const time = event.timeStamp - last.at;
    if (time > 0) last = { x: event.clientX, at: event.timeStamp, speed: (event.clientX - last.x) / time };
    drag.value = { ...drag.value, x: event.clientX - drag.value.from };
  },
  onPointerup: () => {
    // Far enough, or a quick flick in the same direction.
    const flick = Math.abs(last.speed) > 0.5 && Math.abs(x.value) > 24 && Math.sign(last.speed) === Math.sign(x.value);
    if (Math.abs(x.value) > FAR || flick) swipe(x.value > 0 ? "right" : "left");
    else drag.value = null;
  },
  onPointercancel: () => (drag.value = null),
}));
const sure = computed(() => Math.min(1, Math.abs(x.value) / FAR));
// The last card that left stays for its way out; the next two show behind the top one.
const leaving = computed(() => gone.value[gone.value.length - 1]!);
const drawn = computed(() => [...cards.filter((card) => card.id === leaving.value?.id), ...left.value.slice(0, 3)]);

function onDivKeydown(event: KeyboardEvent) {
  if (event.target !== (event.currentTarget as HTMLDivElement)) return;
  if (event.key === "ArrowLeft") swipe("left");
  else if (event.key === "ArrowRight") swipe("right");
  else if (event.key === "Backspace" && gone.value.length > 0) undo();
  else return;
  event.preventDefault();
}
</script>

<template>
  <section data-slot="swipe-deck" :class="cn('flex w-full max-w-80 flex-col gap-4', className)">
    <div
      role="group"
      :aria-label="top ? top.label : l.done"
      :aria-describedby="`${id}-left`"
      :tabindex="0"
      @keydown="onDivKeydown"
      class="relative aspect-[4/5] w-full rounded-xl"
    >
      <div
        v-if="!top"
        class="absolute inset-0 flex animate-fade-in items-center justify-center rounded-xl border border-dashed border-line-strong p-6 text-center text-small text-fg-muted"
      >
        <slot name="empty">
          <template v-if="empty">{{ empty }}</template>
          <template v-else>{{ l.done }}</template>
        </slot>
      </div>
      <div
        v-for="card in drawn"
        :key="card.id"
        :aria-hidden="!(left.indexOf(card) === 0)"
        :inert="!(left.indexOf(card) === 0)"
        v-bind="left.indexOf(card) === 0 ? hold : {}"
        :style="{
          zIndex: left.indexOf(card) < 0 ? 4 : 3 - left.indexOf(card),
          transform:
            left.indexOf(card) < 0
              ? `translateX(${leaving.side === 'right' ? 140 : -140}%) rotate(${leaving.side === 'right' ? 16 : -16}deg)`
              : left.indexOf(card) === 0
                ? `translateX(${x}px) rotate(${x / 18}deg)`
                : `translateY(${left.indexOf(card) * 10}px) scale(${1 - left.indexOf(card) * 0.04})`,
        }"
        :class="
          cn(
            'absolute inset-0 overflow-hidden rounded-xl border border-line bg-bg text-left shadow-md select-none [&_img]:pointer-events-none',
            left.indexOf(card) < 0 && 'pointer-events-none opacity-0',
            left.indexOf(card) === 0 && 'cursor-grab touch-pan-y active:cursor-grabbing',
            !(left.indexOf(card) === 0 && drag) && 'transition-[transform,opacity] duration-(--duration-slower) ease-out',
          )
        "
      >
        <RenderNode :node="card.content" />
        <span
          v-if="left.indexOf(card) === 0 && x !== 0"
          aria-hidden="true"
          :style="{ opacity: sure }"
          :class="
            cn(
              'absolute top-4 rounded-md px-3 py-1 text-small font-semibold',
              x > 0 ? 'left-4 bg-success-subtle text-success' : 'right-4 bg-danger-subtle text-danger',
            )
          "
        >
          {{ x > 0 ? l.right : l.left }}
        </span>
      </div>
    </div>
    <div class="flex items-center justify-center gap-4 pt-2">
      <IconButton
        variant="secondary"
        size="lg"
        :aria-label="l.left"
        :aria-disabled="!top"
        @click="swipe('left')"
        class="rounded-full text-danger"
      >
        <slot name="left-icon"><CancelStrokeIcon aria-hidden="true" /></slot>
      </IconButton>
      <IconButton
        variant="secondary"
        size="md"
        :aria-label="l.undo"
        :aria-disabled="gone.length === 0"
        @click="gone.length > 0 && undo()"
        class="rounded-full"
      >
        <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
      </IconButton>
      <IconButton
        variant="secondary"
        size="lg"
        :aria-label="l.right"
        :aria-disabled="!top"
        @click="swipe('right')"
        class="rounded-full text-success"
      >
        <slot name="right-icon"><HeartStrokeIcon aria-hidden="true" /></slot>
      </IconButton>
    </div>
    <p :id="`${id}-left`" class="text-center text-caption text-fg-muted tabular-nums">{{ fill(l.remaining, { count: left.length }) }}</p>
    <span role="status" class="sr-only">{{ said }}</span>
  </section>
</template>
