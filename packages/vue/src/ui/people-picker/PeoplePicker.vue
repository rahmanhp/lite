<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from "reka-ui";
import { computed, type HTMLAttributes, ref, shallowRef, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { fieldBox, fieldText, fill, type InputAttrs, useActiveOption, useControlled } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import { TagChip, tagKeyDown } from "../tag-input";
import { LABELS, type PickablePerson } from "./people-picker";
import PersonAvatar from "./PersonAvatar.vue";
import PersonOption from "./PersonOption.vue";

/** People to assign, invite or share with: type a name, choose from the list, and each one becomes a tag with a picture. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "onKeydown" | "disabled" | "name" | "max" | "placeholder"> {
  class?: HTMLAttributes["class"];
  onKeydown?: (event: KeyboardEvent) => void;
  disabled?: boolean;
  name?: string;
  max?: number;
  placeholder?: string;
  people: PickablePerson[];
  /** Ids of the chosen people. */
  modelValue?: string[];
  defaultValue?: string[];
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  onKeydown: onKeyDownProp,
  disabled,
  name,
  max = Infinity,
  placeholder,
  people,
  modelValue: valueProp,
  defaultValue = [],
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [ids: string[]];
  /** Called while people type, to load others from a server. Set `people` to the result. */
  search: [query: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const open = ref(false);
const query = ref("");
const said = ref("");
const box = useTemplateRef<HTMLDivElement>("box");
const field = useTemplateRef<HTMLInputElement>("field");
const list = useTemplateRef<HTMLUListElement>("list");
// People who were chosen stay known after a search returns others.
const known = shallowRef<Record<string, PickablePerson>>({});
const find = (personId: string) => people.find((person) => person.id === personId) ?? known.value[personId];
const chosen = computed(() => value.value.flatMap((personId) => find(personId) ?? []));
const words = computed(() => query.value.trim().toLowerCase());
const rows = computed(() => people.filter((person) => `${person.name} ${person.detail ?? ""}`.toLowerCase().includes(words.value)));

const search = (text: string) => {
  query.value = text;
  emit("search", text);
};
const remove = (person: PickablePerson) => {
  value.value = value.value.filter((other) => other !== person.id);
  said.value = fill(l.value.removed, { name: person.name });
};
const toggle = (index: number) => {
  const person = rows.value[index]!;
  if (value.value.includes(person.id)) remove(person);
  else {
    if (max > 1 && value.value.length >= max) return;
    known.value = { ...known.value, [person.id]: person };
    const count = value.value.length + 1;
    value.value = max === 1 ? [person.id] : [...value.value, person.id];
    said.value = fill(l.value.added, { name: person.name });
    if (count >= max) open.value = false;
  }
  search("");
  field.value?.focus();
};
const activeOption = useActiveOption(() => rows.value.length, toggle, list);

function onDivMousedown(event: MouseEvent) {
  if (disabled || (event.target as Element).closest("button")) return;
  if (!(event.target as Element).closest("input")) event.preventDefault();
  field.value?.focus();
  open.value = true;
}

function onInputInput(event: Event) {
  search((event.target as HTMLInputElement).value);
  activeOption.setActive(0);
  open.value = true;
}

function onInputKeydown(event: KeyboardEvent) {
  onKeyDownProp?.(event);
  if (event.defaultPrevented) return;
  if (!open.value && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
    event.preventDefault();
    open.value = true;
  } else if (open.value && activeOption.onKeyDown(event)) return;
  else if ((event.key === "Backspace" || event.key === "ArrowLeft") && query.value === "" && chosen.value.length > 0) {
    event.preventDefault();
    const buttons = box.value?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
    buttons?.[buttons.length - 1]?.focus();
  } else if (event.key === "Tab") open.value = false;
}

function onPopoverContentInteractOutside(event: CustomEvent) {
  if (box.value?.contains(event.target as Node)) event.preventDefault();
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverAnchor as-child>
      <div
        ref="box"
        data-slot="people-picker"
        @mousedown="onDivMousedown"
        :class="cn(fieldBox, 'min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small', className)"
      >
        <ul role="list" :aria-label="l.people" class="contents">
          <TagChip
            v-for="person in chosen"
            :key="person.id"
            :disabled="disabled"
            @remove="
              () => {
                remove(person);
                field?.focus();
              }
            "
            :remove-label="fill(l.remove, { name: person.name })"
            @key-down="tagKeyDown($event, field, () => remove(person))"
          >
            <template #leading><PersonAvatar :person="person" class="size-5" /></template>
            <template #default>{{ person.name }}</template>
          </TagChip>
        </ul>
        <input
          ref="field"
          role="combobox"
          :aria-expanded="open"
          aria-autocomplete="list"
          :aria-controls="open ? `${id}-list` : undefined"
          :aria-activedescendant="open && activeOption.active.value >= 0 ? `${id}-${rows[activeOption.active.value]!.id}` : undefined"
          autocomplete="off"
          :value="query"
          :disabled="disabled"
          :placeholder="chosen.length === 0 ? placeholder : undefined"
          @input="onInputInput"
          @keydown="onInputKeydown"
          :class="cn(fieldText, 'h-6 w-auto min-w-20 flex-1 px-1.5')"
          v-bind="$attrs"
        />
        <template v-if="name"><input v-for="personId in value" :key="personId" type="hidden" :name="name" :value="personId" /></template>
        <span role="status" class="sr-only">{{ said }}</span>
      </div>
    </PopoverAnchor>
    <PopoverPortal>
      <!-- A press on an option keeps the focus in the field. -->
      <PopoverContent
        :aria-label="l.people"
        align="start"
        :side-offset="4"
        :collision-padding="16"
        @open-auto-focus="$event.preventDefault()"
        @close-auto-focus="$event.preventDefault()"
        @interact-outside="onPopoverContentInteractOutside"
        @mousedown="$event.preventDefault()"
        :class="cn(floatingPanel, 'w-(--reka-popover-trigger-width) min-w-56 rounded-md')"
      >
        <ul
          ref="list"
          :id="`${id}-list`"
          role="listbox"
          :aria-label="l.people"
          :aria-multiselectable="max > 1"
          :class="cn('max-h-60 overflow-y-auto overscroll-contain p-1', rows.length === 0 && 'hidden')"
        >
          <PersonOption
            v-for="(person, i) in rows"
            :key="person.id"
            :id="`${id}-${person.id}`"
            :person="person"
            :selected="value.includes(person.id)"
            :active="i === activeOption.active.value"
            @click="toggle(i)"
            @pointermove="i !== activeOption.active.value && activeOption.setActive(i)"
          />
        </ul>
        <p role="status" class="px-3 py-6 text-center text-small text-fg-muted empty:hidden">{{ rows.length === 0 ? l.empty : "" }}</p>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
