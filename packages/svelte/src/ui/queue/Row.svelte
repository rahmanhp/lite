<script lang="ts">
  import { ArrowUpStrokeIcon, CancelStrokeIcon, PencilStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { IconButton } from "../icon-button";
  import type { RowProps } from "./queue";

  let { item, labels: l, hint, dragging, onGrab, onMove, onRemove, onSendNow, onEdit }: RowProps = $props();
</script>

<button
  type="button"
  data-action="move"
  aria-label={l.move(item.text)}
  aria-describedby={hint}
  onpointerdown={onGrab}
  onkeydown={(event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    onMove(event.key === "ArrowUp" ? -1 : 1);
  }}
  class={cn(
    "flex size-8 shrink-0 touch-none items-center justify-center rounded-md text-fg-muted transition-colors hover:text-fg",
    dragging ? "cursor-grabbing" : "cursor-grab",
  )}
>
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" class="size-4">
    {#each [4, 8, 12] as y}
      {#each [6, 10] as x (`${x}-${y}`)}
        <circle cx={x} cy={y} r="1"></circle>
      {/each}
    {/each}
  </svg>
</button>
<span class="flex min-w-0 flex-1 flex-col">
  <span title={item.text} class="line-clamp-2 text-small text-fg">{item.text}</span>
  {#if item.details}
    <span class="truncate text-caption text-fg-muted"><Render node={item.details} /></span>
  {/if}
</span>
<span class="flex shrink-0 items-center text-fg-muted">
  {#if onSendNow}
    <IconButton size="sm" aria-label={l.send(item.text)} onclick={onSendNow}>
      <ArrowUpStrokeIcon />
    </IconButton>
  {/if}
  {#if onEdit}
    <IconButton size="sm" aria-label={l.edit(item.text)} onclick={onEdit}>
      <PencilStrokeIcon />
    </IconButton>
  {/if}
  <IconButton size="sm" data-action="remove" aria-label={l.remove(item.text)} onclick={onRemove}>
    <CancelStrokeIcon />
  </IconButton>
</span>
