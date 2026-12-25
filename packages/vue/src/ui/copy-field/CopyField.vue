<script setup lang="ts">
import { CheckStrokeIcon, CopyStrokeIcon, EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText, type InputAttrs } from "../input-utils";
import { LABELS } from "./copy-field";

/** Text people take somewhere else: a link, a key or a code, in a field they can't change, with a Copy button. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "onFocus" | "value" | "size"> {
  class?: HTMLAttributes["class"];
  onFocus?: (event: FocusEvent) => void;
  /** The text to copy, such as a link or an API key. */
  value: string;
  size?: FieldSize;
  /** Hides the text behind dots, with a button to show it. Copy still copies the real text. */
  secret?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, onFocus, value, size = "md", secret = false, labels } = defineProps<Props>();
const emit = defineEmits<{
  copied: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const shown = ref(!secret);
const copied = ref(false);
watchPostEffect((onCleanup) => {
  if (!copied.value) return;
  const timer = setTimeout(() => (copied.value = false), 2000);
  onCleanup(() => clearTimeout(timer));
});

const copy = async () => {
  try {
    await navigator.clipboard.writeText(value);
    copied.value = true;
    emit("copied");
  } catch {
    // The browser refused the clipboard: say nothing rather than a false "Copied". The text can still be selected.
  }
};

function onInputFocus(event: FocusEvent) {
  onFocus?.(event);
  (event.target as HTMLInputElement).select();
}

function onInputCopy(event: ClipboardEvent) {
  if (shown.value) return;
  event.preventDefault();
  event.clipboardData?.setData("text/plain", value);
}
</script>

<template>
  <div data-slot="copy-field" :class="cn(fieldBox, fieldSizes[size], className)">
    <!-- Copying the selection of a hidden key gives the key, not the dots. -->
    <input
      type="text"
      readonly
      :value="shown ? value : '•'.repeat(Math.min(value.length, 24))"
      @focus="onInputFocus"
      @copy="onInputCopy"
      :class="cn(fieldText, 'truncate pr-2 pl-3 font-mono')"
      v-bind="$attrs"
    />
    <button v-if="secret" type="button" :aria-label="shown ? l.hide : l.show" @click="shown = !shown" :class="cn(fieldAction, 'mr-1.5')">
      <EyeSlashStrokeIcon v-if="shown" aria-hidden="true" />
      <EyeStrokeIcon v-else aria-hidden="true" />
    </button>
    <button
      type="button"
      @click="copy"
      :class="
        cn(
          'flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-r-md border-l border-line px-3 text-small font-medium transition-colors hover:bg-muted focus-visible:-outline-offset-2 [&_svg]:size-4',
          copied && 'text-success',
        )
      "
    >
      <CheckStrokeIcon v-if="copied" aria-hidden="true" class="animate-spring-in" />
      <CopyStrokeIcon v-else aria-hidden="true" />
      <!-- Both words take the same place, so the field does not change its width. -->
      <span class="grid *:col-start-1 *:row-start-1">
        <span :aria-hidden="copied || undefined" :class="cn(copied && 'invisible')">{{ l.copy }}</span>
        <span :aria-hidden="!copied || undefined" :class="cn(!copied && 'invisible')">{{ l.copied }}</span>
      </span>
    </button>
    <span role="status" class="sr-only">{{ copied ? l.copied : "" }}</span>
  </div>
</template>
