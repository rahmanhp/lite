<script setup lang="ts">
import { ArrowCounterClockwiseStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useId } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import { HEIGHT, LABELS, LETTERS, type Point, safe, sizeOf, svg, toPath, WIDTH } from "./signature-pad";

/**
 * A place to sign with a finger, a pen or a mouse. People who can't draw switch to Type and write their name. The
 * result is an SVG, sharp at any size.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, disabled = false, labels } = defineProps<Props>();
const emit = defineEmits<{
  /** Called with the signature as an SVG, or `null` once it is empty. */
  valueChange: [svg: string | null];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const mode = ref<"draw" | "type">("draw");
const strokes = shallowRef<Point[][]>([]);
const name = ref("");
let drawing = false;
// Points arrive faster than the pad draws, so the handlers read and write the lines here.
let lines: Point[][] = [];
const empty = computed(() => (mode.value === "draw" ? strokes.value.length === 0 : name.value.trim() === ""));

const sendDrawing = (next: Point[][]) => {
  const paths = next.map((points) => `<path d="${toPath(points)}"/>`).join("");
  emit(
    "valueChange",
    next.length === 0
      ? null
      : svg(`<g fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`),
  );
};
const sendName = (text: string) =>
  emit(
    "valueChange",
    text.trim() === ""
      ? null
      : svg(
          `<text x="300" y="115" text-anchor="middle" dominant-baseline="middle" font-size="${sizeOf(text)}" font-family="${LETTERS}">${safe(text.trim())}</text>`,
        ),
  );
const pointOf = (event: PointerEvent): Point => {
  const box = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
  const scale = box.width ? WIDTH / box.width : 1;
  return [Math.round((event.clientX - box.left) * scale * 10) / 10, Math.round((event.clientY - box.top) * scale * 10) / 10];
};
const show = (next: Point[][]) => {
  lines = next;
  strokes.value = next;
};
const replace = (next: Point[][]) => {
  show(next);
  sendDrawing(next);
};
const end = () => {
  if (!drawing) return;
  drawing = false;
  sendDrawing(lines);
};

function onToggleGroupUpdateModelValue(next: string) {
  if (!next) return;
  mode.value = next as typeof mode.value;
  if (next === "draw") sendDrawing(strokes.value);
  else sendName(name.value);
}

function onButtonClick() {
  if (mode.value === "draw") replace([]);
  else {
    name.value = "";
    sendName("");
  }
}

function onSvgPointerdown(event: PointerEvent) {
  if (event.button !== 0) return;
  (event.currentTarget as SVGSVGElement).setPointerCapture?.(event.pointerId);
  drawing = true;
  show([...lines, [pointOf(event)]]);
}

function onSvgPointermove(event: PointerEvent) {
  if (!drawing) return;
  const point = pointOf(event);
  const line = lines[lines.length - 1]!;
  const [x, y] = line[line.length - 1]!;
  // Points closer than this only make the line shake.
  if (Math.hypot(point[0] - x, point[1] - y) < 3) return;
  show([...lines.slice(0, -1), [...line, point]]);
}

function onInputInput(event: Event) {
  name.value = (event.target as HTMLInputElement).value;
  sendName((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div
    data-slot="signature-pad"
    :class="cn('flex w-full flex-col gap-2', disabled && 'pointer-events-none opacity-50', className)"
    :inert="disabled"
  >
    <div class="flex h-8 items-center gap-1">
      <ToggleGroup
        type="single"
        size="sm"
        :aria-label="l.mode"
        :model-value="mode"
        @update:model-value="onToggleGroupUpdateModelValue"
        class="mr-auto"
      >
        <ToggleGroupItem value="draw">{{ l.draw }}</ToggleGroupItem>
        <ToggleGroupItem value="type">{{ l.type }}</ToggleGroupItem>
      </ToggleGroup>
      <Button v-if="mode === 'draw'" size="sm" variant="ghost" :disabled="empty" @click="replace(strokes.slice(0, -1))">
        <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />{{ l.undo }}</Button
      >
      <Button size="sm" variant="ghost" :disabled="empty" @click="onButtonClick">{{ l.clear }}</Button>
    </div>
    <div
      class="@container relative aspect-3/1 overflow-hidden rounded-lg border border-line bg-bg transition-colors select-none hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link"
    >
      <span aria-hidden="true" class="absolute inset-x-6 bottom-[22%] h-px bg-line-strong"></span>
      <template v-if="mode === 'draw'">
        <span
          v-if="empty"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-6 bottom-[calc(22%+0.5rem)] text-small text-fg-muted"
          >{{ l.hint }}</span
        >
        <svg
          :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
          role="img"
          :aria-label="empty ? l.pad : l.signed"
          @pointerdown="onSvgPointerdown"
          @pointermove="onSvgPointermove"
          @pointerup="end"
          @pointercancel="end"
          class="absolute inset-0 size-full cursor-crosshair touch-none"
        >
          <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="stroke-fg">
            <path v-for="(points, i) in strokes" :key="i" :d="toPath(points)"></path>
          </g>
        </svg> </template
      ><input
        v-else
        :id="`${id}-name`"
        :aria-label="l.name"
        :placeholder="l.name"
        autocomplete="name"
        :maxlength="60"
        :value="name"
        @input="onInputInput"
        :style="{ fontFamily: name ? LETTERS : undefined, fontSize: name ? `min(2.5rem, ${sizeOf(name) / 6}cqw)` : undefined }"
        class="absolute inset-x-6 bottom-[22%] h-3/5 w-[calc(100%-3rem)] bg-transparent text-center text-body text-fg outline-none placeholder:text-fg-subtle"
      />
    </div>
  </div>
</template>
