<script lang="ts">
  import { Background, type Edge, MarkerType, SvelteFlow } from "@xyflow/svelte";
  import { untrack } from "svelte";
  import Controls from "./Controls.svelte";
  import { FIT, HEIGHT, LABELS, layout, NODE_TYPES, type StepNode, WIDTH, type WorkflowCanvasProps } from "./workflow-canvas";

  let {
    steps,
    links,
    direction,
    onValueChange,
    onStepMove,
    labels: l,
    value = $bindable(),
  }: Omit<WorkflowCanvasProps, "labels"> & { labels: typeof LABELS } = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const down = $derived(direction === "down");
  const fresh = $derived.by(() => {
    const spots = layout(steps, links, down);
    const byId = new Map(steps.map((step) => [step.id, step]));
    return steps.map((step): StepNode => {
      const next = links.filter((link) => link.from === step.id).flatMap((link) => byId.get(link.to)?.title ?? []);
      return {
        id: step.id,
        type: "step",
        position: step.position ?? spots.get(step.id) ?? { x: 0, y: 0 },
        width: WIDTH,
        height: HEIGHT,
        data: { step, down },
        selected: step.id === value,
        ariaLabel: [step.title, step.details, l.status[step.status ?? "pending"], next.length ? l.next(next) : ""]
          .filter(Boolean)
          .join(", "),
      };
    });
  });
  let nodes = $state.raw(untrack(() => fresh));
  let turnedFrom = untrack(() => down);
  // New data keeps what Svelte Flow measured, and the place of a step that was dragged.
  $effect.pre(() => {
    const turned = turnedFrom !== down;
    turnedFrom = down;
    const old = new Map(untrack(() => nodes).map((node) => [node.id, node]));
    nodes = fresh.map((node) => {
      const before = old.get(node.id);
      if (!before) return node;
      return { ...before, ...node, position: turned || node.data.step.position ? node.position : before.position };
    });
  });
  const edges = $derived.by(() => {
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
</script>

<!-- The page scrolls with the wheel; zoom with a pinch, Ctrl or ⌘ and the wheel, or the buttons. -->
<SvelteFlow
  bind:nodes
  {edges}
  nodeTypes={NODE_TYPES}
  onnodeclick={({ node }) => setValue(node.id)}
  onnodedragstop={({ targetNode }) => targetNode && onStepMove?.(targetNode.id, targetNode.position)}
  onkeydown={(event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const id = (event.target as HTMLElement).closest<HTMLElement>(".svelte-flow__node")?.dataset.id;
    if (id) setValue(id);
  }}
  nodesDraggable={Boolean(onStepMove)}
  nodesConnectable={false}
  edgesFocusable={false}
  elementsSelectable={Boolean(onValueChange)}
  deleteKey={null}
  fitView
  fitViewOptions={FIT}
  minZoom={0.3}
  maxZoom={1.5}
  zoomOnScroll={false}
  preventScrolling={false}
  ariaLabelConfig={{ "node.a11yDescription.default": onStepMove ? l.moveHint : l.hint }}
>
  <Background gap={20} size={1.5} />
  <Controls labels={l} />
</SvelteFlow>
