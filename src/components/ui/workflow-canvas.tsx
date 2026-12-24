"use client";

import { FrameCornersStrokeIcon, MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import {
  Background,
  Handle,
  MarkerType,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";

const LABELS = {
  canvas: "Workflow",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Show everything",
  status: WORK_STATUS_LABELS,
  /** Read after a step, so the lines are clear without seeing them. */
  next: (names: string[]) => `leads to ${names.join(" and ")}`,
  /** How to use a step with a keyboard. */
  hint: "Press Enter to choose this step.",
  moveHint: "Press Enter to choose this step, then use the arrow keys to move it.",
};

export type WorkflowStep = {
  id: string;
  title: string;
  /** The kind of step, or what it does now. */
  details?: string;
  icon?: ReactNode;
  status?: WorkStatus;
  /** Place on the canvas. Steps are laid out from the first to the last when no step has one. */
  position?: { x: number; y: number };
};

export type WorkflowLink = { from: string; to: string; /** A condition, such as "Approved". */ label?: string };

export type WorkflowCanvasProps = Omit<ComponentProps<"div">, "children"> & {
  steps: WorkflowStep[];
  links: WorkflowLink[];
  direction?: "right" | "down";
  /** Id of the chosen step. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Lets people drag the steps. Called with the new place. */
  onStepMove?: (id: string, position: { x: number; y: number }) => void;
  labels?: Partial<typeof LABELS>;
};

type StepNode = Node<{ step: WorkflowStep; down: boolean }, "step">;

const WIDTH = 208;
const HEIGHT = 64;

/**
 * What React Flow needs to work (its own `base.css`, only the parts used here), in Lite colors. It sits in the base
 * layer, so utility classes win over it.
 */
const STYLES = `@layer base {
.react-flow { position: relative; z-index: 0; width: 100%; height: 100%; overflow: hidden; direction: ltr; }
.react-flow__container { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
.react-flow__pane { z-index: 1; touch-action: none; }
.react-flow__pane.draggable { cursor: grab; }
.react-flow__pane.dragging { cursor: grabbing; }
.react-flow__viewport { z-index: 2; transform-origin: 0 0; pointer-events: none; }
.react-flow__renderer { z-index: 4; }
.react-flow__background { z-index: -1; pointer-events: none; }
.react-flow__background-pattern.dots { fill: var(--color-line-strong); }
.react-flow__edges { position: absolute; }
.react-flow__edges svg { position: absolute; overflow: visible; pointer-events: none; }
.react-flow__edge { pointer-events: none; }
.react-flow__edge-path { fill: none; stroke: var(--color-line-strong); stroke-width: 1.5; transition: stroke var(--duration-slow); }
.react-flow__edge.is-done .react-flow__edge-path { stroke: var(--color-success); }
.react-flow__edge.is-running .react-flow__edge-path { stroke: var(--color-link); stroke-dasharray: 6 5; animation: liteds-flow 600ms linear infinite; }
.react-flow__edge-text { fill: var(--color-fg-muted); font-size: 0.75rem; }
.react-flow__edge-textbg { fill: var(--color-surface); }
.react-flow__arrowhead polyline { fill: none; stroke: var(--color-line-strong); }
.react-flow__nodes { pointer-events: none; transform-origin: 0 0; }
.react-flow__node { position: absolute; box-sizing: border-box; transform-origin: 0 0; user-select: none; pointer-events: all; border-radius: var(--radius-lg); }
.react-flow__node.draggable { cursor: grab; }
.react-flow__node.draggable.dragging { cursor: grabbing; }
.react-flow__handle { position: absolute; pointer-events: none; }
.react-flow__handle-left { top: 50%; left: 0; transform: translate(-50%, -50%); }
.react-flow__handle-right { top: 50%; right: 0; transform: translate(50%, -50%); }
.react-flow__handle-top { top: 0; left: 50%; transform: translate(-50%, -50%); }
.react-flow__handle-bottom { bottom: 0; left: 50%; transform: translate(-50%, 50%); }
.react-flow__panel { position: absolute; z-index: 5; margin: 0.75rem; }
.react-flow__panel.bottom { bottom: 0; }
.react-flow__panel.right { right: 0; }
.react-flow__panel.left { left: 0; }
.react-flow__attribution { margin: 0; padding: 0.125rem 0.375rem; font-size: 0.625rem; color: var(--color-fg-muted); }
@keyframes liteds-flow { from { stroke-dashoffset: 11; } }
}`;

/** Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from. */
function layout(steps: WorkflowStep[], links: WorkflowLink[], down: boolean) {
  const rank = new Map(steps.map((step) => [step.id, 0]));
  // At most one round per step, so a loop in the workflow cannot run forever.
  for (let round = 0; round < steps.length; round += 1) {
    let changed = false;
    for (const { from, to } of links) {
      const next = (rank.get(from) ?? 0) + 1;
      if (rank.has(from) && rank.has(to) && next < steps.length && next > (rank.get(to) ?? 0)) {
        rank.set(to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const columns: string[][] = [];
  for (const { id } of steps) (columns[rank.get(id) ?? 0] ??= []).push(id);
  const place = new Map<string, number>();
  const spots = new Map<string, { x: number; y: number }>();
  const across = down ? WIDTH + 32 : HEIGHT + 32;
  const along = down ? HEIGHT + 56 : WIDTH + 64;
  columns.filter(Boolean).forEach((column, i) => {
    const pull = (id: string) => {
      const before = links.filter((link) => link.to === id && place.has(link.from)).map((link) => place.get(link.from) ?? 0);
      return before.length ? before.reduce((sum, at) => sum + at, 0) / before.length : 0;
    };
    const sorted = column.map((id, k) => ({ id, k, pull: pull(id) })).sort((a, b) => a.pull - b.pull || a.k - b.k);
    sorted.forEach(({ id }, k) => {
      const at = (k - (sorted.length - 1) / 2) * across;
      place.set(id, at);
      spots.set(id, down ? { x: at, y: i * along } : { x: i * along, y: at });
    });
  });
  return spots;
}

function Step({ data, selected }: NodeProps<StepNode>) {
  const { step, down } = data;
  const status = step.status ?? "pending";
  const handle = "size-2 rounded-full border border-line-strong bg-bg";
  return (
    <div
      data-status={status}
      className={cn(
        "flex size-full items-center gap-2.5 rounded-lg border bg-bg px-3 text-left shadow-sm transition-[border-color,box-shadow]",
        selected
          ? "border-ring ring-1 ring-ring"
          : { pending: "border-line", running: "border-link", waiting: "border-warning", done: "border-line", error: "border-danger", skipped: "border-line" }[status],
      )}
    >
      <Handle type="target" position={down ? Position.Top : Position.Left} isConnectable={false} className={handle} />
      {step.icon && (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-4">{step.icon}</span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-small font-medium text-fg">{step.title}</span>
        {step.details && (
          <span className={cn("truncate text-caption", status === "error" ? "text-danger" : "text-fg-muted")}>{step.details}</span>
        )}
      </span>
      <StatusMark status={status} className={cn(status === "pending" && "text-line-strong")} />
      <Handle type="source" position={down ? Position.Bottom : Position.Right} isConnectable={false} className={handle} />
    </div>
  );
}

const NODE_TYPES = { step: Step };
const FIT = { padding: "16px", maxZoom: 1 } as const;
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Controls({ labels: l }: { labels: typeof LABELS }) {
  const flow = useReactFlow();
  const speed = () => ({ duration: calm() ? 0 : 250 });
  return (
    <Panel position="bottom-left" className="flex rounded-md border border-line bg-bg shadow-sm">
      <IconButton size="sm" aria-label={l.zoomOut} onClick={() => void flow.zoomOut(speed())}>
        <MinusStrokeIcon />
      </IconButton>
      <IconButton size="sm" aria-label={l.zoomIn} onClick={() => void flow.zoomIn(speed())}>
        <PlusStrokeIcon />
      </IconButton>
      <IconButton size="sm" aria-label={l.fit} onClick={() => void flow.fitView({ ...FIT, ...speed() })}>
        <FrameCornersStrokeIcon />
      </IconButton>
    </Panel>
  );
}

function Flow({ steps, links, direction, value, onValueChange, onStepMove, labels: l }: Omit<WorkflowCanvasProps, "labels"> & { labels: typeof LABELS }) {
  const down = direction === "down";
  const fresh = useMemo(() => {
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
        ariaLabel: [step.title, step.details, l.status[step.status ?? "pending"], next.length ? l.next(next) : ""].filter(Boolean).join(", "),
      };
    });
  }, [steps, links, down, value, l]);
  const [nodes, setNodes, onNodesChange] = useNodesState(fresh);
  const [seen, setSeen] = useState({ fresh, down });
  // New data keeps what React Flow measured, and the place of a step that was dragged.
  if (seen.fresh !== fresh) {
    const turned = seen.down !== down;
    const old = new Map(nodes.map((node) => [node.id, node]));
    setSeen({ fresh, down });
    setNodes(
      fresh.map((node) => {
        const before = old.get(node.id);
        if (!before) return node;
        return { ...before, ...node, position: turned || node.data.step.position ? node.position : before.position };
      }),
    );
  }
  const edges = useMemo(() => {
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
        className: running ? "is-running" : done ? "is-done" : undefined,
        markerEnd: running || done ? undefined : { type: MarkerType.Arrow },
      };
    });
  }, [steps, links]);

  return (
    <ReactFlow<StepNode>
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      onNodesChange={onNodesChange}
      onNodeClick={(_, node) => onValueChange?.(node.id)}
      onNodeDragStop={(_, node) => onStepMove?.(node.id, node.position)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const id = (event.target as HTMLElement).closest<HTMLElement>(".react-flow__node")?.dataset.id;
        if (id) onValueChange?.(id);
      }}
      nodesDraggable={Boolean(onStepMove)}
      nodesConnectable={false}
      edgesFocusable={false}
      elementsSelectable={Boolean(onValueChange)}
      deleteKeyCode={null}
      fitView
      fitViewOptions={FIT}
      minZoom={0.3}
      maxZoom={1.5}
      // The page scrolls with the wheel; zoom with a pinch, Ctrl or ⌘ and the wheel, or the buttons.
      zoomOnScroll={false}
      preventScrolling={false}
      ariaLabelConfig={{ "node.a11yDescription.default": onStepMove ? l.moveHint : l.hint }}
    >
      <Background gap={20} size={1.5} />
      <Controls labels={l} />
    </ReactFlow>
  );
}

/**
 * The steps of an automation and how they connect. Steps are laid out by themselves, or stay where you put them; the
 * line into a running step moves, and finished lines turn green. Drag to look around, pinch to zoom. It fills the
 * height of its parent. Built on React Flow.
 */
export function WorkflowCanvas({
  steps,
  links,
  direction = "right",
  value,
  onValueChange,
  onStepMove,
  labels,
  className,
  ...props
}: WorkflowCanvasProps) {
  const l = useMemo(() => ({ ...LABELS, ...labels }), [labels]);
  return (
    <div
      data-slot="workflow-canvas"
      role="group"
      aria-label={l.canvas}
      className={cn("h-full min-h-60 w-full overflow-hidden rounded-xl border border-line bg-surface", className)}
      {...props}
    >
      <style href="liteds-workflow-canvas" precedence="default">
        {STYLES}
      </style>
      <ReactFlowProvider>
        <Flow
          steps={steps}
          links={links}
          direction={direction}
          value={value}
          onValueChange={onValueChange}
          onStepMove={onStepMove}
          labels={l}
        />
      </ReactFlowProvider>
    </div>
  );
}
