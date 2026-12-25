<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import { type ButtonHTMLAttributes, computed, type HTMLAttributes, onBeforeUnmount, ref } from "vue";
import { cn } from "@/lib/cn";
import { LABELS, SIZES, STAY, TONES } from "./hold-to-confirm";

/**
 * A button that needs a long press, for something that can't be undone. It fills while people hold it and empties when
 * they let go early. Space and Enter can be held as well; a press from a screen reader asks for a second one.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "disabled"> {
  class?: HTMLAttributes["class"];
  disabled?: boolean;
  icon?: string;
  /** How long to hold, in milliseconds. */
  duration?: number;
  tone?: "danger" | "primary";
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
}
const { class: className, disabled, icon, duration = 1200, tone = "danger", size = "md", labels } = defineProps<Props>();
const emit = defineEmits<{
  confirm: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const state = ref<"idle" | "holding" | "hint" | "again" | "done">("idle");
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

const settle = (next: "hint" | "again" | "done") => {
  clearTimeout(timer);
  state.value = next;
  timer = setTimeout(() => (state.value = "idle"), next === "again" ? STAY * 2 : STAY);
};
const confirm = () => {
  settle("done");
  emit("confirm");
};
const start = () => {
  if (disabled || state.value === "holding" || state.value === "done") return;
  clearTimeout(timer);
  state.value = "holding";
  timer = setTimeout(confirm, duration);
};
const stop = () => state.value === "holding" && settle("hint");

const quietFilled = computed(() => TONES[tone]);
/** The words of a state; without them the button shows its own. */
const text = computed(() => ({ idle: "", holding: "", hint: l.value.hint, again: l.value.again, done: l.value.done })[state.value]);
const face = "flex items-center justify-center gap-2 whitespace-nowrap";

function onButtonKeydown(event: KeyboardEvent) {
  if (event.key !== " " && event.key !== "Enter") return;
  event.preventDefault();
  if (!event.repeat) start();
}

function onButtonKeyup(event: KeyboardEvent) {
  if (event.key === " ") event.preventDefault();
  stop();
}

function onButtonClick(event: MouseEvent) {
  // `detail` is 0 for a press without a mouse, a finger or a key.
  if (event.detail !== 0 || state.value === "done") return;
  if (state.value === "again") confirm();
  else settle("again");
}
</script>

<template>
  <button
    type="button"
    data-slot="hold-to-confirm"
    :data-state="state"
    :disabled="disabled"
    @pointerdown="$event.button === 0 && start()"
    @pointerup="stop"
    @pointerleave="stop"
    @pointercancel="stop"
    @contextmenu="$event.preventDefault()"
    @keydown="onButtonKeydown"
    @keyup="onButtonKeyup"
    @blur="stop"
    @click="onButtonClick"
    :class="
      cn(
        'relative inline-grid shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-md font-medium transition-transform duration-(--duration-fast) select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
        state === 'holding' && 'scale-[0.98]',
        quietFilled[0],
        SIZES[size],
        className,
      )
    "
    v-bind="$attrs"
  >
    <span :class="cn(face, 'col-start-1 row-start-1')">
      <CheckStrokeIcon v-if="state === 'done'" aria-hidden="true" class="animate-spring-in" />
      <slot v-else name="icon">{{ icon }}</slot>
      <template v-if="text">{{ text }}</template>
      <slot v-else />
    </span>
    <!-- The same words in the other color, uncovered from left to right while the button is held. -->
    <span
      aria-hidden="true"
      :style="{
        clipPath: state === 'holding' || state === 'done' ? 'inset(0)' : 'inset(0 100% 0 0)',
        transition: `clip-path ${state === 'holding' ? `${duration}ms linear` : '200ms ease-out'}`,
      }"
      :class="cn(face, 'absolute inset-0', quietFilled[1])"
    >
      <CheckStrokeIcon v-if="state === 'done'" aria-hidden="true" class="animate-spring-in" />
      <slot v-else name="icon">{{ icon }}</slot>
      <template v-if="text">{{ text }}</template>
      <slot v-else />
    </span>
  </button>
  <span role="status" class="sr-only">{{ text }}</span>
</template>
