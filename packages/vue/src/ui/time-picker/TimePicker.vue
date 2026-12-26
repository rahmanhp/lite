<script setup lang="ts">
import { ClockStrokeIcon } from "@liteds/icons-vue";
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { computed, type HTMLAttributes, ref, shallowRef, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { openPanel } from "@/lib/focus";
import { fieldAction, fieldBox, type FieldSize, fieldSizes } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import Column from "./Column.vue";
import Segment from "./Segment.vue";
import { LABELS, parse, type Parts, textOf, two } from "./time-picker";

/**
 * A time to type or to choose. Hour, minute and AM or PM are parts of one field: typing moves on to the next part, the
 * up and down arrows change it, and the clock opens columns to choose from.
 */

const {
  modelValue: valueProp,
  defaultValue = "",
  hour12 = true,
  step = 5,
  size = "md",
  id,
  name,
  disabled = false,
  class: className,
  ariaLabel,
  ariaLabelledby: labelledBy,
  ariaDescribedby: describedBy,
  ariaInvalid: invalid = undefined,
  labels,
} = defineProps<{
  /** 24-hour time, such as "14:30". Empty until hour and minute are both filled in. */
  modelValue?: string;
  defaultValue?: string;
  /** 12-hour clock with AM and PM, or 24-hour. The value is 24-hour either way. */
  hour12?: boolean;
  /** Minutes between two options in the panel. People can type any minute. */
  step?: number;
  size?: FieldSize;
  /** Id of the hour field, for a Label with `for`. */
  id?: string;
  name?: string;
  disabled?: boolean;
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  ariaInvalid?: boolean | "true" | "false";
  labels?: Partial<typeof LABELS>;
}>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const parts = shallowRef(parse(valueProp ?? defaultValue));
const afternoon = ref((parts.value.hour ?? 0) >= 12);
const open = ref(false);
const hourField = useTemplateRef<InstanceType<typeof Segment>>("hourField");
const minuteField = useTemplateRef<InstanceType<typeof Segment>>("minuteField");
const periodField = useTemplateRef<HTMLButtonElement>("periodField");

// The parent set another time.
watch(
  () => valueProp,
  (value) => {
    if (value === undefined || value === textOf(parts.value)) return;
    const next = parse(value);
    parts.value = next;
    if (next.hour !== null) afternoon.value = next.hour >= 12;
  },
);

const change = (next: Parts) => {
  const before = textOf(parts.value);
  parts.value = next;
  if (next.hour !== null) afternoon.value = next.hour >= 12;
  if (textOf(next) !== before) emit("update:modelValue", textOf(next));
};
const setPeriod = (pm: boolean) => {
  afternoon.value = pm;
  if (parts.value.hour !== null) change({ ...parts.value, hour: (parts.value.hour % 12) + (pm ? 12 : 0) });
};
/** From the hour on screen (1 to 12, or 0 to 23) to the 24-hour one. */
const toHour = (shown: number) => (hour12 ? (shown % 12) + (afternoon.value ? 12 : 0) : shown);
const shownHour = computed(() => (parts.value.hour === null ? null : hour12 ? parts.value.hour % 12 || 12 : parts.value.hour));
const stepBy = (kind: "hour" | "minute", by: number) => {
  const now = parts.value[kind];
  const count = kind === "hour" ? 24 : 60;
  change({ ...parts.value, [kind]: now === null ? (kind === "hour" ? 9 : 0) : (now + by + count) % count });
};
const hours = computed(() => (hour12 ? [12, ...Array.from({ length: 11 }, (_, i) => i + 1)] : Array.from({ length: 24 }, (_, i) => i)));

function onDivMousedown(event: MouseEvent) {
  if (event.target !== (event.currentTarget as HTMLDivElement) || disabled) return;
  event.preventDefault();
  hourField.value?.focus();
}

function onButtonKeydown(event: KeyboardEvent) {
  const key = event.key.toLowerCase();
  if (key === "a" || key === "p") setPeriod(key === "p");
  else if (key === "arrowup" || key === "arrowdown") setPeriod(!afternoon.value);
  else if (key === "arrowleft" || key === "backspace") minuteField.value?.focus();
  else return;
  event.preventDefault();
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverAnchor as-child>
      <div
        role="group"
        data-slot="time-picker"
        :aria-label="ariaLabel"
        :aria-labelledby="labelledBy"
        @mousedown="onDivMousedown"
        :class="cn(fieldBox, fieldSizes[size], 'w-40 cursor-text gap-0.5 pr-1.5 pl-2.5', className)"
      >
        <Segment
          ref="hourField"
          :id="id"
          :label="l.hour"
          :min="hour12 ? 1 : 0"
          :max="hour12 ? 12 : 23"
          :value="shownHour"
          :disabled="disabled"
          :invalid="invalid"
          :described-by="describedBy"
          @change="change({ ...parts, hour: $event === null ? null : toHour($event) })"
          @step="stepBy('hour', $event)"
          @after="minuteField?.focus()"
        />
        <span aria-hidden="true" class="text-fg-muted">:</span>
        <Segment
          ref="minuteField"
          :label="l.minute"
          :min="0"
          :max="59"
          :value="parts.minute"
          :disabled="disabled"
          :invalid="invalid"
          :described-by="describedBy"
          @change="change({ ...parts, minute: $event })"
          @step="stepBy('minute', $event)"
          @before="hourField?.focus()"
          @after="periodField?.focus()"
        />
        <button
          v-if="hour12"
          ref="periodField"
          type="button"
          :disabled="disabled"
          @click="setPeriod(!afternoon)"
          @keydown="onButtonKeydown"
          class="cursor-pointer rounded-sm px-1 py-0.5 transition-colors hover:bg-muted focus-visible:bg-primary-subtle focus-visible:text-link focus-visible:outline-none disabled:pointer-events-none disabled:text-fg-subtle"
        >
          <span class="sr-only">{{ l.period }}, </span>{{ afternoon ? l.pm : l.am }}
        </button>
        <PopoverTrigger :aria-label="l.open" :disabled="disabled" :class="cn(fieldAction, 'ml-auto')">
          <ClockStrokeIcon aria-hidden="true" />
        </PopoverTrigger>
        <input v-if="name" type="hidden" :name="name" :value="textOf(parts)" />
      </div>
    </PopoverAnchor>
    <PopoverPortal>
      <PopoverContent
        :aria-label="l.open"
        @open-auto-focus="openPanel($event, { 'aria-label': l.open })"
        align="start"
        :side-offset="4"
        :collision-padding="16"
        :class="cn(floatingPanel, 'flex divide-x divide-line rounded-md p-1')"
      >
        <Column
          :label="l.hour"
          :options="hours.map((n) => ({ value: n, text: hour12 ? String(n) : two(n) }))"
          :value="shownHour"
          @pick="change({ hour: toHour($event), minute: parts.minute ?? 0 })"
        />
        <Column
          :label="l.minute"
          :options="Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({ value: i * step, text: two(i * step) }))"
          :value="parts.minute"
          @pick="change({ hour: parts.hour ?? toHour(9), minute: $event })"
        />
        <Column
          v-if="hour12"
          :label="l.period"
          :options="[
            { value: 0, text: l.am },
            { value: 1, text: l.pm },
          ]"
          :value="Number(afternoon)"
          @pick="setPeriod($event === 1)"
        />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
