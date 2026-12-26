<script setup lang="ts">
import { vFocus } from "@/lib/focus";
import { PencilStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { useControlled } from "../input-utils";
import { Spinner } from "../spinner";
import { LABELS } from "./inline-edit";

/**
 * Text that turns into a field when people press it. Enter or a click elsewhere saves, Escape brings the old text
 * back. It takes the type style around it, so a heading stays a heading while it is edited.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "placeholder"> {
  class?: HTMLAttributes["class"];
  /** What the text is, such as "Project name". Names the button and the field. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Called with the new text by Enter or when the field loses focus. While a promise runs the field waits; if it fails, the field stays open. */
  onSave?: (value: string) => void | Promise<unknown>;
  /** Shown while there is no text. */
  placeholder?: string;
  /** An empty text is not saved: the old one comes back. */
  required?: boolean;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  label,
  value: valueProp,
  defaultValue = "",
  onSave,
  placeholder,
  required = false,
  disabled = false,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const value = useControlled(() => valueProp, defaultValue);
const draft = ref<string | null>(null);
const status = ref<"idle" | "saving" | "error">("idle");
const button = useTemplateRef<HTMLButtonElement>("button");
const editing = computed(() => draft.value !== null);

const close = (refocus: boolean) => {
  draft.value = null;
  status.value = "idle";
  // The button comes back in the next frame.
  if (refocus) requestAnimationFrame(() => button.value?.focus());
};
const save = async (refocus: boolean) => {
  if (draft.value === null || status.value === "saving") return;
  const next = draft.value.trim();
  if (next === value.value || (required && next === "")) return close(refocus);
  try {
    const result = onSave?.(next);
    if (result instanceof Promise) {
      status.value = "saving";
      await result;
    }
    value.value = next;
    close(refocus);
  } catch {
    status.value = "error";
  }
};

const box = "-mx-2 rounded-md border px-2 py-1";

function onInputKeydown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Enter") {
    event.preventDefault();
    save(true);
  } else if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    close(true);
  }
}
</script>

<template>
  <div data-slot="inline-edit" :class="cn('flex min-w-0 flex-col gap-1', className)">
    <span v-if="editing" class="relative flex">
      <input
        v-model="draft"
        v-focus
        :aria-label="label"
        :aria-invalid="status === 'error' || undefined"
        :aria-describedby="status === 'error' ? `${id}-error` : undefined"
        :readonly="status === 'saving'"
        :placeholder="placeholder"
        @focus="($event.target as HTMLInputElement).select()"
        @blur="save(false)"
        @keydown="onInputKeydown"
        :class="
          cn(
            box,
            'w-[calc(100%+1rem)] min-w-0 border-link bg-bg ring-1 ring-link outline-none placeholder:text-fg-subtle aria-invalid:border-danger aria-invalid:ring-danger',
            status === 'saving' && 'pr-9 text-fg-muted',
          )
        "
      />
      <Spinner v-if="status === 'saving'" :size="16" :label="l.saving" class="absolute top-1/2 right-1 -mt-2" />
    </span>
    <button
      v-else
      ref="button"
      type="button"
      :disabled="disabled"
      @click="draft = value"
      :class="
        cn(
          box,
          'group/edit flex max-w-[calc(100%+1rem)] min-w-0 cursor-text items-center gap-2 self-start border-transparent text-left transition-colors hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent',
        )
      "
    >
      <span class="sr-only">{{ l.edit.replace("{name}", label) }},</span>
      <span :class="cn('truncate', !value && 'text-fg-muted')">{{ value || placeholder }}</span>
      <PencilStrokeIcon
        v-if="!disabled"
        aria-hidden="true"
        class="size-4 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100"
      />
    </button>
    <p :id="`${id}-error`" role="status" class="text-caption font-regular text-danger empty:hidden">
      {{ status === "error" ? l.error : "" }}
    </p>
  </div>
</template>
