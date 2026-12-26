<script lang="ts">
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { CopyAction } from "../key-value-list";
  import { type JsonViewerProps, LABELS } from "./json-viewer";
  import Node from "./Node.svelte";

  /** Data as a tree that opens and closes, colored by kind, with a button that copies all of it. */
  let {
    ref = $bindable(null),
    value,
    defaultDepth = 1,
    pageSize = 50,
    title,
    labels,
    class: className,
    ...rest
  }: WithRef<JsonViewerProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  // "Open all" and "Close all" build the tree again with another depth.
  let depth = $state.raw(untrack(() => ({ levels: defaultDepth, run: 0 })));
  const all = $derived(depth.levels === Infinity);
</script>

<div
  bind:this={ref}
  data-slot="json-viewer"
  class={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <div class="flex h-10 items-center gap-1 border-b border-line bg-surface pr-2 pl-4">
    <span class="min-w-0 flex-1 truncate text-caption font-medium text-fg-muted">
      {title ?? l.json}
    </span>
    <button
      type="button"
      onclick={() => (depth = { levels: all ? 1 : Infinity, run: depth.run + 1 })}
      class="h-6 shrink-0 cursor-pointer rounded-sm px-2 text-caption font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg"
    >
      {all ? l.collapse : l.expand}
    </button>
    <CopyAction text={JSON.stringify(value, null, 2) ?? ""} label={l.copy} done={l.copied} />
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    role="region"
    aria-label={title ?? l.json}
    tabindex={0}
    class="max-h-96 overflow-auto py-2 pr-4 pl-2 font-mono text-code -outline-offset-2"
  >
    {#key depth.run}
      <ul role="list" class="min-w-max">
        <Node {value} level={0} open={depth.levels} {pageSize} {l} />
      </ul>
    {/key}
  </div>
</div>
