<script lang="ts" generics="Item extends SortableItem">
  import { DragDropProvider } from "@dnd-kit/svelte";
  import { ArrowDownStrokeIcon, ArrowUpStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { keepFocus } from "@/lib/focus";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { arrayMove, dragSetup, upAndDown } from "../drag-utils";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import { LABELS, type SortableItem, type SortableListProps } from "./sortable-list";
  import SortableRow from "./SortableRow.svelte";

  /** A list people put in their own order: drag a row by its handle, use the keyboard, or press the arrows. */
  let {
    ref = $bindable(null),
    defaultItems = [],
    onItemsChange,
    renderItem,
    moveButtons = true,
    labels,
    class: className,
    items = $bindable(defaultItems),
    ...rest
  }: WithRef<SortableListProps<Item>, "ol"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const drag = untrack(() => dragSetup(l.help, { modifiers: upAndDown }));
  const setItems = (next: Item[]) => {
    items = next;
    onItemsChange?.(next);
  };
  // The order while a row is held; the parent hears about it at the drop.
  let draft = $state.raw<Item[] | null>(null);
  const shown = $derived(draft ?? items);
  let said = $state("");
  const at = (id: unknown) => shown.findIndex((item) => item.id === id);
  const say = (text: string, id: unknown) => fill(text, { name: shown[at(id)]?.label ?? "", position: at(id) + 1, total: shown.length });
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const { label } = items[from];
    keepFocus();
    setItems(arrayMove(items, from, to));
    said = fill(l.moved, { name: label, position: to + 1, total: items.length });
  };
</script>

<DragDropProvider
  {...drag}
  onDragStart={({ operation: { source } }) => {
    draft = items;
    said = say(l.picked, source?.id);
  }}
  onDragOver={(event) => {
    // The rows follow `draft`; without this, dnd-kit would move the elements itself.
    event.preventDefault();
    const { source, target } = event.operation;
    if (!source || !target || source.id === target.id || at(target.id) < 0) return;
    draft = arrayMove(shown, at(source.id), at(target.id));
    said = say(l.moved, source.id);
  }}
  onDragEnd={({ operation: { source }, canceled }) => {
    const next = draft;
    if (canceled) draft = null;
    said = say(canceled ? l.cancelled : l.dropped, source?.id);
    if (!canceled && next?.some((item, i) => item.id !== items[i]?.id)) setItems(next);
    draft = null;
  }}
>
  <ol bind:this={ref} data-slot="sortable-list" role="list" class={cn("flex w-full flex-col gap-2 text-left", className)} {...rest}>
    {#each shown as item, index (item.id)}
      <SortableRow {item} {index} name={fill(l.drag, { name: item.label })}>
        {#if renderItem}
          <div class="min-w-0 flex-1">
            {@render renderItem(item, index)}
          </div>
        {:else}
          {#if item.icon}
            <span class="flex shrink-0 text-fg-muted [&_svg]:size-4.5">
              <Render node={item.icon} />
            </span>
          {/if}
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-small font-medium text-fg">{item.label}</span>
            {#if item.detail}
              <span class="truncate text-caption text-fg-muted">{item.detail}</span>
            {/if}
          </span>
        {/if}
        {#if moveButtons}
          <span class="flex shrink-0">
            <IconButton
              size="sm"
              aria-label={fill(l.up, { name: item.label })}
              aria-disabled={index === 0 || item.disabled}
              onclick={() => !item.disabled && move(index, index - 1)}
              class="text-fg-muted"
            >
              <ArrowUpStrokeIcon aria-hidden="true" />
            </IconButton>
            <IconButton
              size="sm"
              aria-label={fill(l.down, { name: item.label })}
              aria-disabled={index === shown.length - 1 || item.disabled}
              onclick={() => !item.disabled && move(index, index + 1)}
              class="text-fg-muted"
            >
              <ArrowDownStrokeIcon aria-hidden="true" />
            </IconButton>
          </span>
        {/if}
      </SortableRow>
    {/each}
  </ol>
  <span role="status" class="sr-only">{said}</span>
</DragDropProvider>
