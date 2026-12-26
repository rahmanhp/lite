<script setup lang="ts">
import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useSlots, useTemplateRef, watchPostEffect } from "vue";
import { childrenOf } from "@/lib/children";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { fill } from "../input-utils";
import { RenderNode } from "../render-node";
import { LABELS, WIDTHS } from "./carousel";

/**
 * Slides in a row that people swipe, scroll or step through. It is a real scroll area, so a finger, a wheel and the arrow
 * keys all work, and it never moves by itself.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** What the slides are, such as "Photos of the room". */
  ariaLabel?: string;
  /** Slides next to each other where there is room. Narrow places always show one, with a bit of the next. */
  perView?: 1 | 2 | 3;
  /** Dots under the slides. */
  dots?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, ariaLabel, perView = 1, dots = true, labels } = defineProps<Props>();
const emit = defineEmits<{
  slideChange: [index: number];
}>();
const slots = useSlots();

const l = computed(() => ({ ...LABELS, ...labels }));
const track = useTemplateRef<HTMLDivElement>("track");
const slides = () => childrenOf(slots.default);
const at = ref(0);
// The places the track can stop at: fewer than the slides when several fit next to each other.
const stops = ref(slides().length);
let shown = 0;

const step = (box: HTMLElement) => {
  const [first, second] = box.children as unknown as HTMLElement[];
  return first && second ? second.offsetLeft - first.offsetLeft : box.clientWidth;
};
watchPostEffect((onCleanup) => {
  const box = track.value;
  if (!box || slides().length === 0) return;
  const measure = () => {
    if (box.clientWidth === 0) return;
    stops.value = Math.max(1, Math.round((box.scrollWidth - box.clientWidth) / step(box)) + 1);
  };
  const observer = new ResizeObserver(measure);
  observer.observe(box);
  measure();
  onCleanup(() => observer.disconnect());
});

const go = (index: number) => {
  const box = track.value;
  box?.scrollTo({ left: index * step(box), behavior: "smooth" });
};
const current = computed(() => Math.min(at.value, stops.value - 1));

function onDivScroll(event: Event) {
  const box = event.currentTarget as HTMLDivElement;
  const end = box.scrollLeft + box.clientWidth >= box.scrollWidth - 2;
  const index = end ? stops.value - 1 : Math.min(stops.value - 1, Math.round(box.scrollLeft / step(box)));
  if (index === shown) return;
  shown = index;
  at.value = index;
  emit("slideChange", index);
}
</script>

<template>
  <section
    data-slot="carousel"
    aria-roledescription="carousel"
    :aria-label="ariaLabel"
    :class="cn('@container flex w-full flex-col gap-3', className)"
  >
    <div
      ref="track"
      role="group"
      :aria-label="ariaLabel"
      :tabindex="0"
      @scroll="onDivScroll"
      class="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain rounded-lg"
    >
      <div
        v-for="(slide, i) in slides()"
        :key="i"
        role="group"
        aria-roledescription="slide"
        :aria-label="fill(l.slide, { index: i + 1, total: slides().length })"
        :class="cn('min-w-0 shrink-0 grow-0 snap-start', WIDTHS[perView])"
      >
        <RenderNode :node="slide" />
      </div>
    </div>
    <div v-if="stops > 1" class="flex items-center justify-between gap-3">
      <div class="flex min-w-0 flex-wrap items-center">
        <template v-if="dots">
          <button
            v-for="(_, i) in stops"
            :key="i"
            type="button"
            :aria-label="fill(l.go, { index: i + 1 })"
            :aria-current="i === current || undefined"
            @click="go(i)"
            class="group/dot flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full"
          >
            <span
              :class="
                cn(
                  'h-2 rounded-full transition-[width,background-color] duration-(--duration-slow)',
                  i === current ? 'w-5 bg-primary' : 'w-2 bg-line-strong group-hover/dot:bg-fg-muted',
                )
              "
            ></span>
          </button>
        </template>
      </div>
      <div class="flex shrink-0 gap-2">
        <IconButton
          size="sm"
          variant="secondary"
          :aria-label="l.previous"
          :aria-disabled="current === 0"
          @click="current > 0 && go(current - 1)"
        >
          <ChevronLeftStrokeIcon aria-hidden="true" />
        </IconButton>
        <IconButton
          size="sm"
          variant="secondary"
          :aria-label="l.next"
          :aria-disabled="current === stops - 1"
          @click="current < stops - 1 && go(current + 1)"
        >
          <ChevronRightStrokeIcon aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  </section>
</template>
