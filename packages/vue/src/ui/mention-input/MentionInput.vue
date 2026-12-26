<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from "reka-ui";
import {
  computed,
  h,
  type HTMLAttributes,
  shallowRef,
  type TextareaHTMLAttributes,
  useId,
  useTemplateRef,
  type VNodeChild,
  nextTick,
} from "vue";
import { cn } from "@/lib/cn";
import { useActiveOption, useControlled } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import { PersonOption, type PickablePerson } from "../people-picker";
import { RenderNode } from "../render-node";
import { escape, LABELS, TEXT } from "./mention-input";

/**
 * A text box where an @ opens a list of people. The names stand out in the text, the list opens at the caret, and the
 * field grows with what is written.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<TextareaHTMLAttributes, "onBlur" | "onKeydown" | "disabled" | "rows"> {
  class?: HTMLAttributes["class"];
  onBlur?: (event: FocusEvent) => void;
  onKeydown?: (event: KeyboardEvent) => void;
  disabled?: boolean;
  rows?: number;
  people: PickablePerson[];
  modelValue?: string;
  defaultValue?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  onBlur,
  onKeydown: onKeyDownProp,
  disabled,
  rows = 3,
  people,
  modelValue: valueProp,
  defaultValue = "",
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  /** The text, and the ids of the people whose names are in it. */
  "update:modelValue": [value: string, mentioned: string[]];
  /** Called with what is typed after the @, to load others from a server. */
  search: [query: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const value = useControlled(() => valueProp, defaultValue);
const at = shallowRef<{ start: number; query: string } | null>(null);
const field = useTemplateRef<HTMLTextAreaElement>("field");
const list = useTemplateRef<HTMLUListElement>("list");

// Longest names first, so "@Ayu Pratama" wins over "@Ayu".
const names = computed(() => people.map((person) => person.name).sort((a, b) => b.length - a.length));
const pattern = computed(() =>
  names.value.length > 0 ? new RegExp(`@(?:${names.value.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "gu") : null,
);
const change = (next: string) => {
  value.value = next;
  const found = new Set(pattern.value ? next.match(pattern.value) : []);
  emit(
    "update:modelValue",
    next,
    people.filter((person) => found.has(`@${person.name}`)).map((person) => person.id),
  );
};

const query = computed(() => at.value?.query.toLowerCase() ?? "");
const options = computed(() =>
  at.value
    ? people.filter(
        (person) =>
          person.name
            .toLowerCase()
            .split(/\s+/)
            .some((word) => word.startsWith(query.value)) || person.name.toLowerCase().startsWith(query.value),
      )
    : [],
);
const open = computed(() => at.value !== null && options.value.length > 0);
const pick = (index: number) => {
  if (!at.value) return;
  const before = `${value.value.slice(0, at.value.start)}@${options.value[index]!.name} `;
  const caret = before.length;
  change(before + value.value.slice(at.value.start + 1 + at.value.query.length).replace(/^ /, ""));
  at.value = null;
  void nextTick(() => {
    field.value?.focus();
    field.value?.setSelectionRange(caret, caret);
  });
};
const activeOption = useActiveOption(() => options.value.length, pick, list);

/** An @ at the start of a word, and up to two words after it, right before the caret. */
const look = (text: string, end: number) => {
  const match = /(?:^|[\s(])@([\p{L}\p{N}'’.-]*(?: [\p{L}\p{N}'’.-]*)?)$/u.exec(text.slice(0, end));
  const next = match ? { start: end - match[1]!.length - 1, query: match[1]! } : null;
  if (next?.query !== at.value?.query || next?.start !== at.value?.start) {
    at.value = next;
    activeOption.setActive(0);
    if (next) emit("search", next.query);
  }
};

// The copy of the text: names get a mark, and an empty span at the @ is where the list opens.
const copy = () => {
  const nodes: VNodeChild[] = [];
  const now = at.value;
  let done = 0;
  const upTo = (end: number, key: string) => {
    if (now && now.start >= done && now.start < end) {
      nodes.push(
        value.value.slice(done, now.start),
        h(PopoverAnchor, { key, class: "inline", asChild: true }, () => [h("span")]),
        value.value.slice(now.start, end),
      );
    } else nodes.push(value.value.slice(done, end));
    done = end;
  };
  for (const match of pattern.value ? value.value.matchAll(pattern.value) : []) {
    upTo(match.index, `at-${match.index}`);
    nodes.push(h("mark", { key: match.index, class: "rounded-sm bg-primary-subtle text-link" }, [match[0]]));
    done = match.index + match[0].length;
  }
  upTo(value.value.length, "at-end");
  return nodes;
};

function onTextareaInput(event: Event) {
  change((event.target as HTMLTextAreaElement).value);
  look((event.target as HTMLTextAreaElement).value, (event.target as HTMLTextAreaElement).selectionStart);
}

function onTextareaSelect(event: Event) {
  const { selectionStart, selectionEnd } = event.currentTarget as HTMLTextAreaElement;
  if (at.value && selectionStart === selectionEnd) look((event.currentTarget as HTMLTextAreaElement).value, selectionEnd);
}

function onTextareaKeydown(event: KeyboardEvent) {
  onKeyDownProp?.(event);
  if (event.defaultPrevented || !open.value) return;
  if (event.key === "Tab") {
    event.preventDefault();
    pick(activeOption.active.value);
  } else if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    at.value = null;
  } else activeOption.onKeyDown(event);
}

function onTextareaBlur(event: FocusEvent) {
  onBlur?.(event);
  at.value = null;
}
</script>

<template>
  <PopoverRoot :open="open" @update:open="!$event && (at = null)">
    <div
      data-slot="mention-input"
      :style="{ minHeight: `calc(${rows} * 1.25rem + 1.125rem)` }"
      :class="
        cn(
          'grid w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors hover:border-line-strong has-[textarea:focus-visible]:border-link has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-link has-[[aria-invalid=true]]:border-danger has-[textarea:disabled]:bg-muted has-[textarea:disabled]:text-fg-subtle',
          className,
        )
      "
    >
      <div aria-hidden="true" :class="cn(TEXT, 'pointer-events-none')">
        <RenderNode :node="copy()" />
        <!-- A last empty line has a height only with something in it. -->​
      </div>
      <!-- The copy behind draws the text; only the caret, the selection and the placeholder show here. -->
      <textarea
        ref="field"
        :rows="1"
        :value="value"
        :disabled="disabled"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        :aria-controls="open ? `${id}-list` : undefined"
        :aria-activedescendant="open && activeOption.active.value >= 0 ? `${id}-${options[activeOption.active.value]!.id}` : undefined"
        @input="onTextareaInput"
        @select="onTextareaSelect"
        @keydown="onTextareaKeydown"
        @blur="onTextareaBlur"
        :class="
          cn(TEXT, 'h-full resize-none overflow-hidden bg-transparent text-transparent caret-fg outline-none placeholder:text-fg-subtle')
        "
        v-bind="$attrs"
      ></textarea>
    </div>
    <PopoverPortal>
      <!-- The @ it hangs on is gone when it closes, so it leaves at once. -->
      <PopoverContent
        :aria-label="l.people"
        align="start"
        side="bottom"
        :side-offset="6"
        :collision-padding="16"
        @open-auto-focus="$event.preventDefault()"
        @close-auto-focus="$event.preventDefault()"
        @interact-outside="$event.preventDefault()"
        @mousedown="$event.preventDefault()"
        :class="cn(floatingPanel, 'w-60 rounded-md data-[state=closed]:animate-none')"
      >
        <ul ref="list" :id="`${id}-list`" role="listbox" :aria-label="l.people" class="max-h-60 overflow-y-auto overscroll-contain p-1">
          <PersonOption
            v-for="(person, i) in options"
            :key="person.id"
            :id="`${id}-${person.id}`"
            :person="person"
            :selected="false"
            :active="i === activeOption.active.value"
            @click="pick(i)"
            @pointer-move="i !== activeOption.active.value && activeOption.setActive(i)"
          />
        </ul>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
