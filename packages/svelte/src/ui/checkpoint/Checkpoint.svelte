<script lang="ts">
  import { ArrowCounterClockwiseStrokeIcon, BookmarkStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { type CheckpointProps, LABELS } from "./checkpoint";

  /**
   * A saved point in a conversation: a line across the page with a name, a time and Restore. Restore asks once in the
   * same place, because it takes later work away. Escape or Cancel goes back.
   */
  let { title, details, onRestore, restored = false, warning, labels, class: className, ...rest }: CheckpointProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  let asking = $state(false);
  let root = $state<HTMLDivElement | null>(null);
  let moved: "cancel" | "restore" | "root" | null = null;
  // The buttons change places: the focus goes to the safe answer, then back to Restore, or to the line when it is gone.
  $effect(() => {
    void [asking, restored];
    return untrack(() => {
      if (!moved) return;
      const target = moved === "root" ? null : root?.querySelector<HTMLElement>(`[data-action=${moved}]`);
      moved = null;
      (target ?? root)?.focus({ preventScroll: true });
    });
  });
  const ask = (next: boolean) => {
    moved = next ? "cancel" : "restore";
    asking = next;
  };
  const line = "h-px min-w-4 flex-1 bg-line";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={root}
  data-slot="checkpoint"
  data-restored={restored || undefined}
  role="group"
  aria-label={title}
  tabindex={-1}
  onkeydown={(event) => {
    if (event.key !== "Escape" || !asking) return;
    event.stopPropagation();
    ask(false);
  }}
  class={cn("flex w-full flex-col items-center gap-2 rounded-md text-left", className)}
  {...rest}
>
  <div class="flex w-full items-center gap-3">
    <span aria-hidden="true" class={line}></span>
    <span class="flex min-w-0 items-center gap-2 text-caption">
      <BookmarkStrokeIcon aria-hidden="true" class={cn("size-4 shrink-0", restored ? "text-link" : "text-fg-muted")} />
      <span class="truncate font-medium text-fg">{title}</span>
      {#if details}
        <span class="shrink-0 text-fg-muted"><Render node={details} /></span>
      {/if}
    </span>
    {#if restored}
      <span class="shrink-0 animate-spring-in rounded-full bg-primary-subtle px-2 py-0.5 text-caption font-medium text-link">
        {l.restored}
      </span>
    {:else if onRestore && !asking}
      <Button size="sm" variant="ghost" data-action="restore" onclick={() => ask(true)} class="px-2 text-caption">
        <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
        {l.restore}
      </Button>
    {/if}
    <span aria-hidden="true" class={line}></span>
  </div>
  {#if asking && !restored}
    <div
      class="flex max-w-full animate-spring-in flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-lg border border-line bg-bg py-2 pr-2 pl-4 shadow-md"
    >
      <span class="mr-auto flex flex-col">
        <span class="text-small font-medium text-fg">{l.question}</span>
        {#if warning}
          <span class="text-caption text-fg-muted"><Render node={warning} /></span>
        {/if}
      </span>
      <span class="flex gap-2">
        <Button size="sm" variant="ghost" data-action="cancel" onclick={() => ask(false)}>
          {l.cancel}
        </Button>
        <Button
          size="sm"
          onclick={() => {
            moved = "root";
            asking = false;
            onRestore?.();
          }}
        >
          {l.confirm}
        </Button>
      </span>
    </div>
  {/if}
  <span role="status" class="sr-only">{restored ? `${title}, ${l.restored}` : ""}</span>
</div>
