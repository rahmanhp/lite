<script setup lang="ts">
import { elementOf } from "@/lib/focus";
import {
  EnvelopeStrokeIcon,
  FileTextStrokeIcon,
  PlaySolidIcon,
  PlusStrokeIcon,
  SparkleStrokeIcon,
  TrashStrokeIcon,
  WrenchStrokeIcon,
} from "@liteds/icons-vue";
import { type ComponentPublicInstance, computed, h, ref, shallowRef, useTemplateRef, type VNodeChild, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RenderNode } from "@/components/ui/render-node";
import { Textarea } from "@/components/ui/textarea";
import { WorkflowCanvas, type WorkflowLink } from "@/components/ui/workflow-canvas";

type Kind = "start" | "model" | "tool" | "mail";

type Step = { id: string; kind: Kind; title: string; does: string };

/** Example content: replace it with your own. */
const content = {
  title: "Answer new requests",
  test: "Test it",
  testing: "Testing",
  passed: "The test went through",
  add: "Add a step",
  kinds: { start: "Start", model: "Ask the assistant", tool: "Use a tool", mail: "Send an email" } as Record<Kind, string>,
  fresh: "New step",
  edit: "Step",
  name: "Name",
  does: "What it does",
  remove: "Remove step",
  removed: (name: string) => `Removed ${name}`,
  first: "The start of a workflow cannot be removed.",
  empty: "Pick a step to change it.",
  steps: [
    { id: "form", kind: "start", title: "New request", does: "Runs when someone sends the form." },
    { id: "sort", kind: "model", title: "Sort it", does: "Decide if this is a question or a bug." },
    { id: "ticket", kind: "tool", title: "Make a ticket", does: "Add it to the list of the support team." },
    { id: "send", kind: "mail", title: "Send answer", does: "Email the person who asked." },
  ] as Step[],
};

const ICONS: Record<Kind, VNodeChild> = {
  start: h(FileTextStrokeIcon),
  model: h(SparkleStrokeIcon),
  tool: h(WrenchStrokeIcon),
  mail: h(EnvelopeStrokeIcon),
};

/** An automation as a drawing: pick a step to change it, add one after it, and test the whole way before turning it on. */

const steps = shallowRef(content.steps);
const chosen = ref<string | undefined>("sort");
const message = ref("");
// The step the test is at. The example plays it; follow your own run here instead.
const at = ref<number | null>(null);
let count = 0;
const name = useTemplateRef<ComponentPublicInstance>("name");
const step = computed(() => steps.value.find((item) => item.id === chosen.value));
const testing = computed(() => at.value !== null && at.value < steps.value.length);
const total = computed(() => steps.value.length);

watchPostEffect((onCleanup) => {
  const now = at.value;
  if (now === null || now >= total.value) return;
  const timer = setTimeout(() => {
    at.value = now + 1;
    if (now + 1 === total.value) message.value = content.passed;
  }, 900);
  onCleanup(() => clearTimeout(timer));
});

const links = computed<WorkflowLink[]>(() => steps.value.slice(1).map((item, i) => ({ from: steps.value[i]!.id, to: item.id })));
const change = (part: Partial<Step>) => (steps.value = steps.value.map((item) => (item.id === chosen.value ? { ...item, ...part } : item)));
const add = (kind: Kind) => {
  count += 1;
  const id = `step-${count}`;
  const after = step.value ? steps.value.indexOf(step.value) + 1 : steps.value.length;
  steps.value = [...steps.value.slice(0, after), { id, kind, title: content.fresh, does: "" }, ...steps.value.slice(after)];
  chosen.value = id;
  at.value = null;
  message.value = "";
};

function onDropdownMenuContentCloseAutoFocus(event: Event) {
  // A new step is named first.
  if (step.value?.title !== content.fresh) return;
  event.preventDefault();
  elementOf<HTMLInputElement>(name.value)?.select();
}

function onButtonClick() {
  if (testing.value) return;
  message.value = "";
  at.value = 0;
}

function onButtonClick2() {
  const gone = step.value;
  if (!gone) return;
  const before = steps.value[steps.value.indexOf(gone) - 1]!;
  steps.value = steps.value.filter((item) => item !== gone);
  chosen.value = before.id;
  at.value = null;
  message.value = content.removed(gone.title);
  elementOf(name.value)?.focus();
}
</script>

<template>
  <div class="w-full max-w-240 @container">
    <div class="overflow-hidden rounded-lg border border-line bg-bg">
      <header class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h2 class="text-small font-semibold">{{ content.title }}</h2>
          <p role="status" class="text-caption text-fg-muted">{{ testing ? content.testing : message }}</p>
        </div>
        <div class="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button size="sm" variant="secondary" :disabled="testing"> <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" @close-auto-focus="onDropdownMenuContentCloseAutoFocus">
              <DropdownMenuItem v-for="kind in ['model', 'tool', 'mail'] as const" :key="kind" @select="add(kind)">
                <RenderNode :node="ICONS[kind]" />{{ content.kinds[kind] }}</DropdownMenuItem
              >
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" :aria-disabled="testing || undefined" @click="onButtonClick">
            <PlaySolidIcon aria-hidden="true" />{{ content.test }}</Button
          >
        </div>
      </header>
      <div class="grid @min-[34rem]:grid-cols-[1fr_16rem]">
        <!-- A new number of steps is shown from the start again. -->
        <WorkflowCanvas
          :key="steps.length"
          v-model="chosen"
          class="h-120 rounded-none border-0"
          direction="down"
          :steps="
            steps.map((item, i) => ({
              id: item.id,
              title: item.title || content.fresh,
              details: content.kinds[item.kind],
              icon: ICONS[item.kind],
              status: at === null ? undefined : i < at ? 'done' : i === at ? 'running' : 'pending',
            }))
          "
          :links="links"
        />
        <aside :aria-label="content.edit" class="border-t border-line p-4 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
          <div v-if="step" class="flex flex-col gap-4">
            <p class="flex items-center gap-2 text-caption font-medium text-fg-muted [&_svg]:size-4">
              <RenderNode :node="ICONS[step.kind]" />{{ content.kinds[step.kind] }}
            </p>
            <div class="flex flex-col gap-1.5">
              <Label for="workflow-name">{{ content.name }}</Label>
              <Input
                id="workflow-name"
                ref="name"
                :value="step.title"
                @input="change({ title: ($event.target as HTMLInputElement).value })"
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <Label for="workflow-does">{{ content.does }}</Label>
              <Textarea
                id="workflow-does"
                :rows="4"
                :value="step.does"
                @input="change({ does: ($event.target as HTMLTextAreaElement).value })"
              />
            </div>
            <p v-if="step.kind === 'start'" class="text-caption text-fg-muted">{{ content.first }}</p>
            <Button v-else size="sm" variant="secondary" :disabled="testing" @click="onButtonClick2">
              <TrashStrokeIcon aria-hidden="true" />{{ content.remove }}</Button
            >
          </div>
          <p v-else class="text-small text-fg-muted">{{ content.empty }}</p>
        </aside>
      </div>
    </div>
  </div>
</template>
