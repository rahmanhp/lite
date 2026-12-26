<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";

  let {
    icon,
    title,
    text,
    time,
    class: className,
  }: { icon: RenderNode; title: string; text: string; time?: string; class?: string } = $props();
</script>

<div class={cn("flex items-center gap-3 rounded-lg border border-line bg-bg p-3 text-left shadow-sm", className)}>
  <span aria-hidden="true" class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-5">
    <Render node={icon} />
  </span>
  <span class="flex min-w-0 flex-1 flex-col">
    <span class="truncate text-small font-medium text-fg">{title}</span>
    <span class="truncate text-caption text-fg-muted">{text}</span>
  </span>
  {#if time}
    <span class="shrink-0 self-start text-caption text-fg-muted">{time}</span>
  {/if}
</div>
