<script setup lang="ts">
import { CheckCircleSolidIcon, CheckStrokeIcon } from "@liteds/icons-vue";
import { computed, type FormHTMLAttributes, type HTMLAttributes, ref, shallowRef, useId, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { checkboxVariants } from "../checkbox";
import { fill, useControlled } from "../input-utils";
import { radioVariants } from "../radio-group";
import { LABELS, type PollOption } from "./poll";

/** A question people vote on. After the vote, the answers turn into bars that grow to their share. */

interface Props extends /* @vue-ignore */ FormHTMLAttributes {
  class?: HTMLAttributes["class"];
  question: string;
  options: PollOption[];
  /** Ids this person voted for. An empty list shows the choices. */
  value?: string[];
  defaultValue?: string[];
  /** More than one answer can be chosen. */
  multiple?: boolean;
  /** Voting is over: only the results show. */
  closed?: boolean;
  /** Text after the number of votes, such as "2 days left". */
  note?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  question,
  options,
  value: valueProp,
  defaultValue = [],
  multiple = false,
  closed = false,
  note,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  vote: [ids: string[]];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const form = useTemplateRef<HTMLFormElement>("form");
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("vote", next),
);
const chosen = shallowRef(value.value);
const changing = ref(false);
const voted = ref(false);
const results = computed(() => closed || (value.value.length > 0 && !changing.value));
const counts = computed(() => options.map((option) => option.votes + (value.value.includes(option.id) ? 1 : 0)));
const total = computed(() => counts.value.reduce((sum, count) => sum + count, 0));
const most = computed(() => Math.max(...counts.value));

// The Vote button goes away once it is pressed: keep the focus on the poll instead of losing it.
watchPostEffect(() => {
  if (voted.value) form.value?.focus({ preventScroll: true });
});

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  if (chosen.value.length === 0) return;
  value.value = chosen.value;
  changing.value = false;
  voted.value = true;
}

function onButtonClick() {
  chosen.value = value.value;
  changing.value = true;
  voted.value = false;
}
</script>

<template>
  <form
    ref="form"
    data-slot="poll"
    :tabindex="-1"
    :aria-labelledby="`${id}-question`"
    @submit="onFormSubmit"
    :class="cn('flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4', className)"
  >
    <p :id="`${id}-question`" class="text-body font-medium text-fg">{{ question }}</p>
    <ul v-if="results" role="list" class="flex flex-col gap-1.5">
      <li
        v-for="(option, i) in options"
        :key="option.id"
        class="relative flex min-h-10 items-center gap-2 overflow-hidden rounded-md bg-surface px-3 text-small text-fg"
      >
        <span
          aria-hidden="true"
          :style="{ width: `${total === 0 ? 0 : Math.round((counts[i]! / total) * 100)}%` }"
          :class="
            cn(
              'absolute inset-y-0 left-0 animate-grow-x rounded-md transition-[width] duration-(--duration-slowest)',
              value.includes(option.id) ? 'bg-primary-subtle' : 'bg-muted',
            )
          "
        ></span>
        <span :class="cn('relative min-w-0 py-2', counts[i] === most && 'font-medium')">{{ option.label }}</span>
        <span v-if="value.includes(option.id)" class="relative flex shrink-0 text-link">
          <CheckCircleSolidIcon aria-hidden="true" class="size-4 animate-spring-in" />
          <span class="sr-only">{{ l.yours }}</span>
        </span>
        <span :class="cn('relative ml-auto shrink-0 tabular-nums', counts[i] === most ? 'font-medium' : 'text-fg-muted')">
          {{ total === 0 ? 0 : Math.round((counts[i]! / total) * 100) }}%
        </span>
      </li>
    </ul>
    <div v-else :role="multiple ? 'group' : 'radiogroup'" :aria-labelledby="`${id}-question`" class="flex flex-col gap-1.5">
      <label
        v-for="option in options"
        :key="option.id"
        :class="
          cn(
            'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-small text-fg transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
            chosen.includes(option.id) ? 'border-primary bg-primary-subtle' : 'border-line hover:bg-muted',
          )
        "
      >
        <input
          :type="multiple ? 'checkbox' : 'radio'"
          :name="`${id}-option`"
          :checked="chosen.includes(option.id)"
          @change="
            chosen = multiple
              ? chosen.includes(option.id)
                ? chosen.filter((other) => other !== option.id)
                : [...chosen, option.id]
              : [option.id]
          "
          class="sr-only"
        />
        <span
          aria-hidden="true"
          :data-state="chosen.includes(option.id) ? 'checked' : 'unchecked'"
          :class="multiple ? checkboxVariants() : radioVariants()"
        >
          <template v-if="chosen.includes(option.id)">
            <CheckStrokeIcon v-if="multiple" />
            <span v-else class="animate-spring-in rounded-full bg-primary-fg"></span>
          </template>
        </span>
        {{ option.label }}
      </label>
    </div>
    <div class="flex min-h-8 items-center justify-between gap-3">
      <p class="text-caption text-fg-muted">
        {{
          [total === 1 ? l.oneVote : fill(l.votes, { count: total.toLocaleString("en-US") }), closed ? l.closed : note]
            .filter(Boolean)
            .join(" · ")
        }}
      </p>
      <Button v-if="!results" key="vote" size="sm" type="submit" :disabled="chosen.length === 0">{{ l.vote }}</Button>
      <Button v-if="results && !closed" key="change" size="sm" variant="ghost" @click="onButtonClick">{{ l.change }}</Button>
    </div>
  </form>
</template>
