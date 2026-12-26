<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import { computed, type FormHTMLAttributes, type HTMLAttributes, shallowRef, useId, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { LABELS } from "./clarifying-question";

/**
 * Figma `Web / Clarifying Question`: a question with ready answers, as radio buttons or checkboxes in 36px rows. The
 * number keys pick an answer while the group has focus and Enter sends it; then only the answer stays.
 */

interface Props extends /* @vue-ignore */ FormHTMLAttributes {
  class?: HTMLAttributes["class"];
  question: string;
  /** Two to four ready answers, the recommended one first. */
  answers: string[];
  /** More than one answer can be on. */
  multiple?: boolean;
  /** The answer that was given. Leave it out to let the card keep it; an empty list means it was skipped. */
  answer?: string[];
  /** Shows Skip when set: the assistant chooses. */
  onSkip?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, question, answers, multiple = false, answer, onSkip, labels } = defineProps<Props>();
const emit = defineEmits<{
  send: [answers: string[]];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const form = useTemplateRef<HTMLFormElement>("form");
const chosen = shallowRef<string[]>([]);
const given = shallowRef<string[] | null>(null);
/** The answer that was given, `null` while the card still asks. */
const final = computed(() => answer ?? given.value);
// The answers go away once one is sent: keep the focus on the card instead of losing it.
watchPostEffect(() => {
  if (given.value) form.value?.focus({ preventScroll: true });
});

const pick = (value: string) => {
  const now = chosen.value;
  if (!multiple) chosen.value = [value];
  else chosen.value = now.includes(value) ? now.filter((v) => v !== value) : answers.filter((v) => v === value || now.includes(v));
};
const send = () => {
  if (final.value || chosen.value.length === 0) return;
  given.value = chosen.value;
  emit("send", chosen.value);
};
const onKeyDown = (event: KeyboardEvent) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === "Enter") {
    event.preventDefault();
    send();
    return;
  }
  const index = Number(event.key) - 1;
  if (!/^[1-9]$/.test(event.key) || index >= answers.length) return;
  event.preventDefault();
  pick(answers[index]!);
  (event.currentTarget as HTMLElement).querySelectorAll("input")[index]?.focus();
};

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  send();
}

function onButtonClick() {
  given.value = [];
  onSkip?.();
}
</script>

<template>
  <form
    ref="form"
    data-slot="clarifying-question"
    :tabindex="-1"
    :aria-labelledby="`${id}-question`"
    @submit="onFormSubmit"
    :class="cn('flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4', className)"
  >
    <p :id="`${id}-question`" class="text-small font-medium text-fg">{{ question }}</p>
    <p v-if="final" class="flex items-center gap-2 text-small text-fg-muted">
      <CheckStrokeIcon v-if="final.length > 0" aria-hidden="true" class="size-4 shrink-0 text-success" />
      {{ final.length > 0 ? final.join(", ") : l.skipped }}
    </p>
    <template v-else>
      <div :role="multiple ? 'group' : 'radiogroup'" :aria-labelledby="`${id}-question`" @keydown="onKeyDown" class="flex flex-col gap-1.5">
        <label
          v-for="(text, i) in answers"
          :key="text"
          :class="
            cn(
              'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-small text-fg transition-colors duration-(--duration-fast) has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
              chosen.includes(text) ? 'border-primary bg-primary-subtle' : 'border-line hover:bg-muted',
            )
          "
        >
          <input
            :type="multiple ? 'checkbox' : 'radio'"
            :name="`${id}-answer`"
            :value="text"
            :checked="chosen.includes(text)"
            @change="pick(text)"
            class="sr-only"
          />
          <span
            aria-hidden="true"
            :class="
              cn(
                'flex size-4.5 shrink-0 items-center justify-center rounded-sm text-caption text-fg-muted tabular-nums',
                chosen.includes(text) ? 'bg-bg' : 'bg-muted',
              )
            "
          >
            {{ i + 1 }}
          </span>
          <span class="min-w-0 flex-1">{{ text }}</span>
          <CheckStrokeIcon v-if="chosen.includes(text)" aria-hidden="true" class="size-4 shrink-0 text-link" />
        </label>
      </div>
      <div :class="cn('flex gap-2', onSkip ? 'justify-between' : 'justify-end')">
        <Button v-if="onSkip" size="sm" variant="ghost" @click="onButtonClick">{{ l.skip }}</Button>
        <Button size="sm" type="submit" :disabled="chosen.length === 0">{{ l.send }}</Button>
      </div>
    </template>
  </form>
</template>
