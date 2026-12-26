<script lang="ts">
  import { CheckStrokeIcon, ColumnsStrokeIcon, FileCodeStrokeIcon, RowsStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { IconButton } from "../icon-button";
  import { CODE, diff, type DiffViewerProps, fold, LABELS, type Line, NUMBER, pairs, ROW, SIGN, SIGN_TONE } from "./diff-viewer";
  import Text from "./Text.svelte";

  /**
   * What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches
   * without changes are folded. One column by default, or side by side where there is room.
   */
  let {
    ref = $bindable(null),
    name,
    before,
    after,
    onViewChange,
    context = 3,
    status,
    onAccept,
    onReject,
    labels,
    class: className,
    view = $bindable("unified"),
    ...rest
  }: WithRef<DiffViewerProps, "figure"> = $props();

  const setView = (next: "split" | "unified") => {
    view = next;
    onViewChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const lines = $derived(diff(before, after));
  const parts = $derived(fold(lines, context));
  let open = $state.raw<number[]>([]);
  const added = $derived(lines.filter((line) => line.kind === "add").length);
  const removed = $derived(lines.filter((line) => line.kind === "remove").length);
</script>

{#snippet sign(line: Line)}
  <td class={cn("w-5 pl-1 text-center align-top select-none", SIGN_TONE[line.kind])}>
    <span aria-hidden="true">{SIGN[line.kind]}</span>{#if line.kind !== "same"}
      <span class="sr-only">{line.kind === "add" ? l.add : l.remove}</span>
    {/if}
  </td>
{/snippet}

{#snippet unified(list: Line[])}
  {#each list as line (`${line.old}-${line.new}`)}
    <tr data-kind={line.kind} class={ROW[line.kind]}>
      <td class={NUMBER}>{line.old}</td>
      <td class={NUMBER}>{line.new}</td>
      {@render sign(line)}
      <td class={CODE}><Text {line} /></td>
    </tr>
  {/each}
{/snippet}

{#snippet half(line: Line | null, side: "old" | "new")}
  {@const tone = line ? ROW[line.kind] : "bg-surface"}
  <td class={cn(NUMBER, tone, side === "new" && "border-l border-line")}>{line?.[side]}</td>
  <td class={cn(CODE, "pl-2", tone)}>
    {#if line && line.kind !== "same"}
      <span class="sr-only">{line.kind === "add" ? l.add : l.remove}{" "}</span>
    {/if}{#if line}
      <Text {line} />
    {/if}
  </td>
{/snippet}

{#snippet sideBySide(list: Line[])}
  {#each pairs(list) as [left, right] (`${left?.old}-${right?.new}`)}
    <tr>
      {@render half(left, "old")}
      {@render half(right, "new")}
    </tr>
  {/each}
{/snippet}

<figure
  bind:this={ref}
  data-slot="diff-viewer"
  data-view={view}
  class={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <figcaption class="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-surface py-1.5 pr-1.5 pl-3">
    <span class="flex min-w-0 flex-1 items-center gap-2">
      <FileCodeStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
      <span title={name} class="truncate font-mono text-caption text-fg">{name}</span>
      <span class="flex shrink-0 gap-1.5 font-mono text-caption font-medium">
        <span class="text-success"><span aria-hidden="true">+{added}</span><span class="sr-only">{l.added(added)}</span></span>
        <span class="text-danger"><span aria-hidden="true">−{removed}</span><span class="sr-only">{l.removed(removed)}</span></span>
      </span>
    </span>
    <span class="flex shrink-0 items-center gap-1.5">
      {#if onViewChange}
        <IconButton
          size="sm"
          aria-label={view === "split" ? l.unified : l.split}
          onclick={() => setView(view === "split" ? "unified" : "split")}
        >
          {#if view === "split"}
            <RowsStrokeIcon />
          {:else}
            <ColumnsStrokeIcon />
          {/if}
        </IconButton>
      {/if}
      {#if status === "waiting"}
        <Button size="sm" variant="ghost" onclick={onReject}>
          {l.reject}
        </Button>
        <Button size="sm" onclick={onAccept}>
          {l.accept}
        </Button>
      {/if}
      <span role="status" class="text-caption font-medium empty:hidden">
        {#if status && status !== "waiting"}
          <span
            class={cn("mr-1.5 inline-flex animate-spring-in items-center gap-1", status === "accepted" ? "text-success" : "text-fg-muted")}
          >
            {#if status === "accepted"}
              <CheckStrokeIcon aria-hidden="true" class="size-3.5" />
            {/if}
            {l[status]}
          </span>
        {/if}
      </span>
    </span>
  </figcaption>
  {#if added + removed === 0}
    <p class="px-4 py-6 text-center text-small text-fg-muted">{l.same}</p>
  {:else}
    <table class={cn("w-full border-collapse font-mono text-code text-fg", view === "split" && "table-fixed")}>
      {#if view === "split"}
        <colgroup><col class="w-10" /><col /><col class="w-10" /><col /></colgroup>
      {/if}
      <tbody>
        {#each parts as part (part.from)}
          {#if part.hidden && !open.includes(part.from)}
            <tr>
              <td colspan={4} class="p-0">
                <button
                  type="button"
                  onclick={() => (open = [...open, part.from])}
                  class="flex h-8 w-full cursor-pointer items-center justify-center bg-surface font-sans text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:-outline-offset-2"
                >
                  {l.hidden(part.lines.length)}
                </button>
              </td>
            </tr>
          {:else if view === "split"}
            {@render sideBySide(part.lines)}
          {:else}
            {@render unified(part.lines)}
          {/if}
        {/each}
      </tbody>
    </table>
  {/if}
</figure>
