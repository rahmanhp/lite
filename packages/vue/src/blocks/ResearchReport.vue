<script setup lang="ts">
import { vFocus } from "@/lib/focus";
import { FileTextStrokeIcon } from "@liteds/icons-vue";
import { ref, watchPostEffect } from "vue";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { Plan } from "@/components/ui/plan";
import { type Source, SourceMark, Sources } from "@/components/ui/sources";
import { TaskList } from "@/components/ui/task-list";

/** Example content: replace it with your own. */
const content = {
  question: "Should our shop offer same-day delivery in Jakarta?",
  plan: {
    title: "Same-day delivery in Jakarta",
    summary: "I will look at what people expect, what it costs and what similar shops learned.",
    note: "About 5 minutes",
    steps: [
      { id: "demand", title: "Find out how many people want it", details: "Surveys from 2025 and 2026" },
      { id: "cost", title: "Compare the cost of three couriers", details: "Price lists, up to 5 kg" },
      { id: "shops", title: "Read how four similar shops did it" },
      { id: "write", title: "Write a report with advice" },
    ],
  },
  stop: "Stop",
  again: "Ask again",
  report: {
    title: "Same-day delivery in Jakarta",
    type: "Report, 3 sources",
    advice: "Start small: offer it for orders before noon, inside the city, for a fee.",
    parts: [
      {
        title: "People want it, but not for everything",
        text: "Four in ten buyers used same-day delivery last year, mostly for gifts and things they ran out of.",
        source: 0,
      },
      {
        title: "The cost is the same up to 10 km",
        text: "All three couriers charge one price inside the city. Farther out it doubles.",
        source: 1,
      },
      {
        title: "A clear last hour prevents complaints",
        text: "Shops that showed “order before 12:00” next to the button had half as many late orders.",
        source: 2,
      },
    ],
  },
  sources: [
    { title: "Online shopping survey 2026", address: "survey.example.com" },
    { title: "Courier price lists", address: "couriers.example.com" },
    { title: "What four shops learned", address: "shops.example.com" },
  ] as Source[],
};

/** Research in three moments: a plan to agree on, the work while it runs, and a report with a source for every claim. */

const stage = ref<"plan" | "work" | "report">("plan");
const step = ref(0);
const { plan, report, sources } = content;
const total = plan.steps.length;

// The example plays the work. Update the tasks from your model here instead.
watchPostEffect((onCleanup) => {
  if (stage.value !== "work") return;
  const next = step.value + 1;
  const timer = setTimeout(() => (next < total ? (step.value = next) : (stage.value = "report")), 1400);
  onCleanup(() => clearTimeout(timer));
});

const reset = () => {
  stage.value = "plan";
  step.value = 0;
};
</script>

<template>
  <div class="flex w-full max-w-160 flex-col gap-5">
    <Message from="user">{{ content.question }}</Message>
    <Plan
      v-if="stage === 'plan'"
      :title="plan.title"
      :summary="plan.summary"
      :note="plan.note"
      :steps="plan.steps"
      @start="stage = 'work'"
    />
    <div v-if="stage === 'work'" class="flex flex-col items-start gap-3">
      <TaskList
        :title="plan.title"
        :tasks="
          plan.steps.map((task, i) => ({
            id: task.id,
            title: task.title,
            details: i === step ? task.details : undefined,
            status: i < step ? 'done' : i === step ? 'running' : 'pending',
          }))
        "
      />
      <Button size="sm" variant="secondary" v-focus @click="reset">{{ content.stop }}</Button>
    </div>
    <template v-if="stage === 'report'">
      <div class="h-120">
        <ArtifactPanel :title="report.title" :type="report.type" @download="undefined">
          <template #icon><FileTextStrokeIcon /></template>
          <template #preview>
            <article class="flex flex-col gap-5 p-5 sm:p-6">
              <h2 class="text-h4 font-semibold">{{ report.title }}</h2>
              <p class="rounded-lg bg-primary-subtle p-4 text-small font-medium">{{ report.advice }}</p>
              <section v-for="part in report.parts" :key="part.title" class="flex flex-col gap-1">
                <h3 class="text-small font-semibold">{{ part.title }}</h3>
                <p class="text-small text-fg-muted">
                  {{ part.text }}
                  <SourceMark :source="sources[part.source]!" :number="part.source + 1" />
                </p>
              </section>
            </article>
          </template>
        </ArtifactPanel>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <Sources :items="sources" />
        <Button size="sm" variant="ghost" @click="reset">{{ content.again }}</Button>
      </div>
    </template>
  </div>
</template>
