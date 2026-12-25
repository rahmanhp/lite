<script setup lang="ts">
import { CheckCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef, useTemplateRef, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  progress: (step: number, total: number) => `Question ${step} of ${total}`,
  score: "How was your first month with us?",
  scoreHint: "1 is bad, 5 is great.",
  low: "What went wrong?",
  high: "What did you like most?",
  reasonsHint: "Choose as many as you want.",
  lowReasons: ["Too slow", "Hard to find things", "Something was missing", "The price", "Something else"],
  highReasons: ["Easy to start", "Fast", "Looks good", "Helpful people", "Something else"],
  text: "Is there anything we should know?",
  textHint: "You can leave this empty.",
  back: "Back",
  next: "Next",
  send: "Send",
  thanks: "Thank you",
  thanksText: "We read every answer. Yours helps us decide what to make next.",
  again: "Change my answers",
};

const STEPS = 3;

/** Three short questions, one at a time. The second one depends on the score, and the last one is free to skip. */

const step = ref(1);
const score = ref(0);
const reasons = shallowRef<string[]>([]);
const text = ref("");
const heading = useTemplateRef<HTMLHeadingElement>("heading");
let moved = false;
// The next question takes the focus, so keyboard and screen reader users start at the top of it.
watch(
  step,
  () => {
    if (moved) heading.value?.focus();
  },
  { flush: "post" },
);
const go = (to: number) => {
  moved = true;
  step.value = to;
};
const happy = computed(() => score.value >= 4);
const title = computed(() =>
  step.value === 1
    ? content.score
    : step.value === 2
      ? happy.value
        ? content.high
        : content.low
      : step.value === 3
        ? content.text
        : content.thanks,
);
const hint = computed(() =>
  step.value === 1 ? content.scoreHint : step.value === 2 ? content.reasonsHint : step.value === 3 ? content.textHint : content.thanksText,
);

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  go(step.value + 1);
}

function onRatingUpdateModelValue(value: number) {
  score.value = value;
  reasons.value = [];
}
</script>

<template>
  <Card class="w-full max-w-120 gap-6 p-6">
    <div v-if="step <= STEPS" class="flex flex-col gap-2">
      <p class="text-caption text-fg-muted">{{ content.progress(step, STEPS) }}</p>
      <Progress :value="((step - 1) / STEPS) * 100" :aria-label="content.progress(step, STEPS)" />
    </div>
    <form :class="step > STEPS ? 'flex flex-col items-center gap-6 py-6 text-center' : 'flex flex-col gap-6'" @submit="onFormSubmit">
      <div :class="step > STEPS ? 'flex flex-col items-center gap-1' : 'flex flex-col gap-1'">
        <CheckCircleStrokeIcon v-if="step > STEPS" aria-hidden="true" class="mb-2 size-10 text-success" />
        <h2 ref="heading" id="feedback-survey-title" :tabindex="-1" class="text-h5 font-semibold outline-none">{{ title }}</h2>
        <p id="feedback-survey-hint" class="text-small text-fg-muted">{{ hint }}</p>
      </div>
      <Rating
        v-if="step === 1"
        size="lg"
        aria-labelledby="feedback-survey-title"
        aria-describedby="feedback-survey-hint"
        :model-value="score"
        @update:model-value="onRatingUpdateModelValue"
      />
      <FilterChips v-if="step === 2" :aria-label="title">
        <FilterChip
          v-for="reason in happy ? content.highReasons : content.lowReasons"
          :key="reason"
          :model-value="reasons.includes(reason)"
          @update:model-value="reasons = $event ? [...reasons, reason] : reasons.filter((other) => other !== reason)"
        >
          {{ reason }}
        </FilterChip>
      </FilterChips>
      <Textarea
        v-if="step === 3"
        v-model="text"
        :rows="4"
        aria-labelledby="feedback-survey-title"
        aria-describedby="feedback-survey-hint"
      />
      <Button v-if="step > STEPS" type="button" size="sm" variant="ghost" @click="go(1)">{{ content.again }}</Button>
      <div v-else class="flex justify-between gap-2">
        <Button v-if="step > 1" type="button" variant="ghost" @click="go(step - 1)">{{ content.back }}</Button>
        <span v-else></span>
        <Button type="submit" :disabled="step === 1 && score === 0">{{ step === STEPS ? content.send : content.next }}</Button>
      </div>
    </form>
  </Card>
</template>
