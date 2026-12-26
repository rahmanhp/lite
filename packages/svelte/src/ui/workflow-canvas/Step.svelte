<script lang="ts">
  import { Handle, type NodeProps, Position } from "@xyflow/svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { StatusMark } from "../status-mark";
  import type { StepNode } from "./workflow-canvas";

  let { data, selected }: NodeProps<StepNode> = $props();

  const { step, down } = $derived(data);
  const status = $derived(step.status ?? "pending");
  const handle = "size-2 rounded-full border border-line-strong bg-bg";
</script>

<div
  data-status={status}
  class={cn(
    "flex size-full items-center gap-2.5 rounded-lg border bg-bg px-3 text-left shadow-sm transition-[border-color,box-shadow]",
    selected
      ? "border-ring ring-1 ring-ring"
      : {
          pending: "border-line",
          running: "border-link",
          waiting: "border-warning",
          done: "border-line",
          error: "border-danger",
          skipped: "border-line",
        }[status],
  )}
>
  <Handle type="target" position={down ? Position.Top : Position.Left} isConnectable={false} class={handle} />
  {#if step.icon}
    <span class="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted [&_svg]:size-4">
      <Render node={step.icon} />
    </span>
  {/if}
  <span class="flex min-w-0 flex-1 flex-col">
    <span class="truncate text-small font-medium text-fg">{step.title}</span>
    {#if step.details}
      <span class={cn("truncate text-caption", status === "error" ? "text-danger" : "text-fg-muted")}>{step.details}</span>
    {/if}
  </span>
  <StatusMark {status} class={cn(status === "pending" && "text-line-strong")} />
  <Handle type="source" position={down ? Position.Bottom : Position.Right} isConnectable={false} class={handle} />
</div>
