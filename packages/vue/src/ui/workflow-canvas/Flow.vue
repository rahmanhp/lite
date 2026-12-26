<script setup lang="ts">
import { type Edge, MarkerType, type NodeDragEvent, type NodeMouseEvent, useVueFlow, VueFlow } from "@vue-flow/core";
import { computed, shallowRef, useId, watch } from "vue";
import Background from "./Background.vue";
import Controls from "./Controls.vue";
import Step from "./Step.vue";
import { HEIGHT, LABELS, layout, type StepNode, WIDTH, type WorkflowLink, type WorkflowStep } from "./workflow-canvas";

const {
  modelValue: value,
  direction,
  "onUpdate:modelValue": onValueChange,
  steps,
  links,
  onStepMove,
  labels: l,
} = defineProps<{
  /** Id of the chosen step. */
  modelValue?: string;
  direction?: "right" | "down";
  "onUpdate:modelValue"?: (id: string) => void;
  steps: WorkflowStep[];
  links: WorkflowLink[];
  /** Lets people drag the steps. Called with the new place. */
  onStepMove?: (id: string, position: { x: number; y: number }) => void;
  labels: typeof LABELS;
}>();

const down = computed(() => direction === "down");
const fresh = computed(() => {
  const spots = layout(steps, links, down.value);
  const byId = new Map(steps.map((step) => [step.id, step]));
  return steps.map((step): StepNode => {
    const next = links.filter((link) => link.from === step.id).flatMap((link) => byId.get(link.to)?.title ?? []);
    return {
      id: step.id,
      type: "step",
      position: step.position ?? spots.get(step.id) ?? { x: 0, y: 0 },
      width: WIDTH,
      height: HEIGHT,
      data: { step, down: down.value, chosen: step.id === value },
      ariaLabel: [step.title, step.details, l.status[step.status ?? "pending"], next.length ? l.next(next) : ""].filter(Boolean).join(", "),
    };
  });
});
// Vue Flow keeps the place of a step that was dragged; new data has to keep it too.
const vueFlowId = useId();
const { getNodes } = useVueFlow(vueFlowId);
const nodes = shallowRef<StepNode[]>(fresh.value);
watch([fresh, down], ([next, turnedTo], [, before]) => {
  const old = new Map(getNodes.value.map((node) => [node.id, node.position]));
  nodes.value = next.map((node) =>
    turnedTo !== before || node.data?.step.position ? node : { ...node, position: old.get(node.id) ?? node.position },
  );
});
const edges = computed(() => {
  const status = new Map(steps.map((step) => [step.id, step.status ?? "pending"]));
  return links.map((link): Edge => {
    const [from, to] = [status.get(link.from), status.get(link.to)];
    const running = from === "done" && (to === "running" || to === "waiting");
    const done = from === "done" && to === "done";
    return {
      id: `${link.from}-${link.to}`,
      source: link.from,
      target: link.to,
      label: link.label,
      type: "smoothstep",
      class: running ? "is-running" : done ? "is-done" : undefined,
      markerEnd: running || done ? undefined : { type: MarkerType.Arrow },
    };
  });
});

function onNodeClick({ node }: NodeMouseEvent) {
  onValueChange?.(node.id);
}

function onNodeDragStop({ node }: NodeDragEvent) {
  onStepMove?.(node.id, { ...node.position });
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== "Enter" && event.key !== " ") return;
  const id = (event.target as HTMLElement).closest<HTMLElement>(".vue-flow__node")?.dataset.id;
  if (id) onValueChange?.(id);
}

/** Vue Flow describes its steps in fixed words, about keys that do nothing here. */
function describe() {
  const hint = document.getElementById(`vue-flow__node-desc-${vueFlowId}`);
  if (hint) hint.textContent = onStepMove ? l.moveHint : l.hint;
}
</script>

<template>
  <!-- The page scrolls with the wheel; zoom with a pinch, Ctrl or ⌘ and the wheel, or the buttons. -->
  <VueFlow
    :id="vueFlowId"
    :nodes="nodes"
    :edges="edges"
    :nodes-draggable="Boolean(onStepMove)"
    :nodes-connectable="false"
    :edges-focusable="false"
    :elements-selectable="Boolean(onValueChange)"
    :delete-key-code="null"
    fit-view-on-init
    :min-zoom="0.3"
    :max-zoom="1.5"
    :zoom-on-scroll="false"
    :prevent-scrolling="false"
    @node-click="onNodeClick"
    @node-drag-stop="onNodeDragStop"
    @keydown="onKeydown"
    @vue:mounted="describe"
  >
    <template #node-step="{ data }"><Step :step="data.step" :down="data.down" :chosen="data.chosen" /></template>
    <Background />
    <Controls :labels="l" />
  </VueFlow>
</template>
