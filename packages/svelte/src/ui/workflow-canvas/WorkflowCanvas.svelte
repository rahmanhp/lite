<script lang="ts">
  import { SvelteFlowProvider } from "@xyflow/svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Flow from "./Flow.svelte";
  import { LABELS, type WorkflowCanvasProps } from "./workflow-canvas";

  /**
   * The steps of an automation and how they connect. Steps are laid out by themselves, or stay where you put them; the
   * line into a running step moves, and finished lines turn green. Drag to look around, pinch to zoom. It fills the
   * height of its parent. Built on Svelte Flow.
   */
  let {
    ref = $bindable(null),
    steps,
    links,
    direction = "right",
    onValueChange,
    onStepMove,
    labels,
    class: className,
    value = $bindable(),
    ...rest
  }: WithRef<WorkflowCanvasProps, "div"> = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
</script>

<div
  bind:this={ref}
  data-slot="workflow-canvas"
  role="group"
  aria-label={l.canvas}
  class={cn("h-full min-h-60 w-full overflow-hidden rounded-xl border border-line bg-surface", className)}
  {...rest}
>
  <SvelteFlowProvider>
    <Flow {steps} {links} {direction} {value} onValueChange={onValueChange && setValue} {onStepMove} labels={l} />
  </SvelteFlowProvider>
</div>

<!-- What Svelte Flow needs to work (its own `base.css`, only the parts used here), in Lite colors. It sits in the base layer,
so utility classes win over it. -->
<style>
  @layer base {
    :global {
      .svelte-flow {
        position: relative;
        z-index: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        direction: ltr;
      }
      .svelte-flow__container {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
      }
      .svelte-flow__pane {
        z-index: 1;
        touch-action: none;
      }
      .svelte-flow__pane.draggable {
        cursor: grab;
      }
      .svelte-flow__pane.dragging {
        cursor: grabbing;
      }
      .svelte-flow__viewport {
        z-index: 2;
        transform-origin: 0 0;
        pointer-events: none;
      }
      .svelte-flow__renderer {
        z-index: 4;
      }
      .svelte-flow__background {
        z-index: -1;
        pointer-events: none;
      }
      .svelte-flow__background-pattern.dots {
        fill: var(--color-line-strong);
      }
      .svelte-flow__edges {
        position: absolute;
      }
      .svelte-flow__edges svg {
        position: absolute;
        overflow: visible;
        pointer-events: none;
      }
      .svelte-flow__edge {
        pointer-events: none;
      }
      .svelte-flow__edge-path {
        fill: none;
        stroke: var(--color-line-strong);
        stroke-width: 1.5;
        transition: stroke var(--duration-slow);
      }
      .svelte-flow__edge.is-done .svelte-flow__edge-path {
        stroke: var(--color-success);
      }
      .svelte-flow__edge.is-running .svelte-flow__edge-path {
        stroke: var(--color-link);
        stroke-dasharray: 6 5;
        animation: liteds-flow 600ms linear infinite;
      }
      .svelte-flow__arrowhead polyline {
        fill: none;
        stroke: var(--color-line-strong);
      }
      .svelte-flow__nodes {
        pointer-events: none;
        transform-origin: 0 0;
      }
      .svelte-flow__node {
        position: absolute;
        box-sizing: border-box;
        transform-origin: 0 0;
        user-select: none;
        pointer-events: all;
        border-radius: var(--radius-lg);
      }
      .svelte-flow__node.draggable {
        cursor: grab;
      }
      .svelte-flow__node.draggable.dragging {
        cursor: grabbing;
      }
      .svelte-flow__handle {
        position: absolute;
        pointer-events: none;
      }
      .svelte-flow__handle-left {
        top: 50%;
        left: 0;
        transform: translate(-50%, -50%);
      }
      .svelte-flow__handle-right {
        top: 50%;
        right: 0;
        transform: translate(50%, -50%);
      }
      .svelte-flow__handle-top {
        top: 0;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      .svelte-flow__handle-bottom {
        bottom: 0;
        left: 50%;
        transform: translate(-50%, 50%);
      }
      .svelte-flow__panel {
        position: absolute;
        z-index: 5;
        margin: 0.75rem;
      }
      .svelte-flow__panel.bottom {
        bottom: 0;
      }
      .svelte-flow__panel.right {
        right: 0;
      }
      .svelte-flow__panel.left {
        left: 0;
      }
      .svelte-flow__attribution {
        margin: 0;
        padding: 0.125rem 0.375rem;
        font-size: 0.625rem;
        color: var(--color-fg-muted);
      }
      .svelte-flow__edge-label {
        position: absolute;
        padding: 0 0.25rem;
        background: var(--color-surface);
        color: var(--color-fg-muted);
        font-size: 0.75rem;
        text-align: center;
      }
    }
  }

  @keyframes -global-liteds-flow {
    from {
      stroke-dashoffset: 11;
    }
  }
</style>
