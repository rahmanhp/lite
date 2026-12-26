<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { PopoverAnchor, PopoverArrow, PopoverClose, PopoverContent, PopoverPortal, PopoverRoot } from "reka-ui";
import { computed, type HTMLAttributes, ref, shallowRef, useId, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { openPanel } from "@/lib/focus";
import { Button } from "../button";
import { iconButtonVariants } from "../icon-button";
import { fill } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import { RenderNode } from "../render-node";
import { type Box, type CoachmarkStep, GAP, LABELS } from "./coachmark";

const {
  steps,
  step,
  labels,
  class: className,
} = defineProps<{
  steps: readonly CoachmarkStep[];
  /** The step to show, from 0. */
  step?: number;
  labels?: Partial<typeof LABELS>;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  /** Called with `false` when people finish the tour or leave it. */
  "update:open": [open: boolean];
  "update:step": [step: number];
  /** Called only when people reach the end. */
  complete: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const inner = ref(0);
const at = computed(() => Math.min(step ?? inner.value, steps.length - 1));
const current = computed(() => steps[at.value]!);
const box = shallowRef<Box | null>(null);
let opener: HTMLElement | null = null;
const titleId = useId();
const textId = useId();
const last = computed(() => at.value === steps.length - 1);

const go = (next: number) => {
  inner.value = next;
  emit("update:step", next);
};

watchPostEffect((onCleanup) => {
  const target = document.querySelector(current.value.target);
  if (!target) return;
  target.scrollIntoView?.({ block: "center", inline: "nearest" });
  let frame = 0;
  const measure = () => {
    const { top, left, width, height } = target.getBoundingClientRect();
    box.value =
      box.value && box.value.top === top && box.value.left === left && box.value.width === width && box.value.height === height
        ? box.value
        : { top, left, width, height };
    frame = requestAnimationFrame(measure);
  };
  frame = requestAnimationFrame(measure);
  onCleanup(() => cancelAnimationFrame(frame));
});

function onPopoverContentOpenAutoFocus(event: Event) {
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  event.preventDefault();
  openPanel(event, { "aria-labelledby": titleId });
  (event.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-coachmark-next]")?.focus();
}

function onPopoverContentCloseAutoFocus(event: Event) {
  event.preventDefault();
  opener?.focus();
}

function onButtonClick() {
  if (!last.value) return go(at.value + 1);
  emit("complete");
  emit("update:open", false);
}
</script>

<template>
  <PopoverRoot v-if="box" open modal @update:open="!$event && emit('update:open', false)">
    <Teleport to="body">
      <PopoverAnchor as-child>
        <!-- The scrim is the shadow of the lit box, so the element itself stays as it is. -->
        <div
          data-slot="coachmark-light"
          aria-hidden="true"
          :style="{
            top: `${box.top - GAP}px`,
            left: `${box.left - GAP}px`,
            width: `${box.width + GAP * 2}px`,
            height: `${box.height + GAP * 2}px`,
          }"
          class="pointer-events-none fixed z-50 animate-fade-in rounded-lg shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-ring transition-[top,left,width,height] duration-(--duration-slow) ease-out"
        ></div>
      </PopoverAnchor>
    </Teleport>
    <PopoverPortal>
      <!-- Leaving the tour is a choice: a press next to the card does not end it. -->
      <PopoverContent
        data-slot="coachmark"
        :aria-labelledby="titleId"
        :aria-describedby="textId"
        :side="current.side ?? 'bottom'"
        :side-offset="12"
        :collision-padding="16"
        @pointer-down-outside="$event.preventDefault()"
        @open-auto-focus="onPopoverContentOpenAutoFocus"
        @close-auto-focus="onPopoverContentCloseAutoFocus"
        :class="cn(floatingPanel, 'flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 p-4 shadow-lg', className)"
      >
        <div aria-live="polite" class="flex flex-col gap-1 pr-8">
          <p :id="titleId" class="text-body font-medium text-fg">{{ current.title }}</p>
          <div :id="textId" class="text-small text-fg-muted">
            <RenderNode :node="current.description" />
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="flex-1 text-caption text-fg-muted tabular-nums">{{ fill(l.progress, { step: at + 1, total: steps.length }) }}</span>
          <Button v-if="at > 0" variant="ghost" size="sm" @click="go(at - 1)">{{ l.back }}</Button>
          <Button data-coachmark-next="" size="sm" @click="onButtonClick">{{ last ? l.done : l.next }}</Button>
        </div>
        <PopoverClose
          :aria-label="l.skip"
          :class="cn(iconButtonVariants({ variant: 'ghost', size: 'sm' }), 'absolute top-2.5 right-2.5 text-fg-muted')"
        >
          <CancelStrokeIcon aria-hidden="true" />
        </PopoverClose>
        <PopoverArrow class="fill-bg stroke-line" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
