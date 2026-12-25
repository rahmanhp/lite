<script setup lang="ts">
import { computed, type HTMLAttributes, ref, shallowRef, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { fieldBox, fieldText, fill, type InputAttrs, useControlled, useShown } from "../input-utils";
import { LABELS, tagKeyDown } from "./tag-input";
import TagChip from "./TagChip.vue";

/**
 * Several short values in one field. Enter or a comma adds what was typed, a pasted list becomes many tags, and
 * Backspace in the empty field goes back to the last tag.
 */

defineOptions({ inheritAttrs: false });
interface Props
  extends /* @vue-ignore */ Omit<InputAttrs, "onPaste" | "onBlur" | "onKeydown" | "disabled" | "name" | "placeholder" | "max" | "pattern"> {
  class?: HTMLAttributes["class"];
  onPaste?: (event: ClipboardEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onKeydown?: (event: KeyboardEvent) => void;
  disabled?: boolean;
  name?: string;
  placeholder?: string;
  modelValue?: string[];
  defaultValue?: string[];
  /** The most tags the field takes. */
  max?: number;
  /** A regular expression every tag should match, such as an email address. Tags that don't are shown as errors. */
  pattern?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  onPaste,
  onBlur,
  onKeydown: onKeyDown,
  disabled,
  name,
  placeholder,
  modelValue: valueProp,
  defaultValue = [],
  max = Infinity,
  pattern,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [tags: string[]];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const tags = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const text = ref("");
const repeat = shallowRef<{ tag: string; count: number } | null>(null);
const said = ref("");
const field = useTemplateRef<HTMLInputElement>("field");
const settle = useShown(field, () => text.value);
const valid = (tag: string) => !pattern || new RegExp(pattern, "u").test(tag);

const add = (raw: string) => {
  const next = [...tags.value];
  let twice = "";
  for (const part of raw.split(/[,;\n\t]/)) {
    const tag = part.trim();
    if (!tag || next.length >= max) continue;
    const same = next.find((other) => other.toLowerCase() === tag.toLowerCase());
    if (same) twice = same;
    else next.push(tag);
  }
  if (next.length > tags.value.length) {
    said.value = fill(l.value.added, { tag: next.slice(tags.value.length).join(", ") });
    tags.value = next;
  } else if (twice) {
    repeat.value = { tag: twice, count: (repeat.value?.count ?? 0) + 1 };
    said.value = fill(l.value.exists, { tag: twice });
  }
  text.value = "";
};
const remove = (tag: string) => {
  tags.value = tags.value.filter((other) => other !== tag);
  said.value = fill(l.value.removed, { tag });
};

function onDivMousedown(event: MouseEvent) {
  if ((event.target as Element).closest("button, input")) return;
  event.preventDefault();
  field.value?.focus();
}

function onInputInput(event: Event) {
  const next = (event.target as HTMLInputElement).value;
  settle();
  if (/[,;]$/.test(next)) add(next);
  else text.value = next;
}

function onInputPaste(event: ClipboardEvent) {
  onPaste?.(event);
  const pasted = event.clipboardData?.getData("text") ?? "";
  if (event.defaultPrevented || !/[,;\n\t]/.test(pasted)) return;
  event.preventDefault();
  add(text.value + pasted);
}

function onInputKeydown(event: KeyboardEvent) {
  onKeyDown?.(event);
  if (event.defaultPrevented || event.isComposing) return;
  if (event.key === "Enter" && text.value.trim()) {
    event.preventDefault();
    add(text.value);
  } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && text.value === "" && tags.value.length > 0) {
    event.preventDefault();
    const buttons = (event.currentTarget as HTMLInputElement).parentElement?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
    buttons?.[buttons.length - 1]?.focus();
  }
}

function onInputBlur(event: FocusEvent) {
  onBlur?.(event);
  if (text.value.trim()) add(text.value);
}
</script>

<template>
  <div
    data-slot="tag-input"
    @mousedown="onDivMousedown"
    :class="cn(fieldBox, 'min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small', className)"
  >
    <ul role="list" :aria-label="l.tags" class="contents">
      <!-- A tag that is typed twice shakes: a new key starts the animation again. -->
      <TagChip
        v-for="tag in tags"
        :key="repeat?.tag === tag ? `${tag}-${repeat.count}` : tag"
        :invalid="!valid(tag)"
        :disabled="disabled"
        @remove="
          () => {
            remove(tag);
            field?.focus();
          }
        "
        :remove-label="fill(l.remove, { tag })"
        @key-down="tagKeyDown($event, field, () => remove(tag))"
        :class="cn(repeat?.tag === tag && 'animate-shake')"
      >
        {{ tag }}
      </TagChip>
    </ul>
    <input
      ref="field"
      type="text"
      autocomplete="off"
      :value="text"
      :disabled="disabled"
      :readonly="tags.length >= max"
      :placeholder="tags.length === 0 ? placeholder : undefined"
      @input="onInputInput"
      @paste="onInputPaste"
      @keydown="onInputKeydown"
      @blur="onInputBlur"
      :class="cn(fieldText, 'h-6 w-auto min-w-20 flex-1 px-1.5')"
      v-bind="$attrs"
    />
    <template v-if="name"><input v-for="tag in tags" :key="tag" type="hidden" :name="name" :value="tag" /></template>
    <span role="status" class="sr-only">{{ said }}</span>
  </div>
</template>
