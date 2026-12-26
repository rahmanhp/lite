<script lang="ts">
  import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon, ChevronsLeftStrokeIcon, ChevronsRightStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import Pane from "./Pane.svelte";
  import { LABELS, type TransferItem, type TransferListProps } from "./transfer-list";

  /**
   * Two lists side by side, or one above the other where it is narrow. Check items and move them with the buttons
   * between the lists, press Enter, or double-click one.
   */
  let {
    ref = $bindable(null),
    items,
    defaultValue = [],
    onValueChange,
    searchable = true,
    labels,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<TransferListProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: string[]) => {
    value = next;
    onValueChange?.(next);
  };
  let picked = $state.raw<string[]>([]);
  let said = $state("");
  const chosen = $derived(value.flatMap((itemId) => items.find((item) => item.id === itemId) ?? []));
  const available = $derived(items.filter((item) => !value.includes(item.id)));
  const pickedIn = (list: TransferItem[]) => list.filter((item) => picked.includes(item.id)).map((item) => item.id);
  const freeIn = (list: TransferItem[]) => list.filter((item) => !item.disabled).map((item) => item.id);
  const move = (ids: string[], to: "available" | "chosen") => {
    if (ids.length === 0) return;
    setValue(to === "chosen" ? [...value, ...ids] : value.filter((itemId) => !ids.includes(itemId)));
    picked = picked.filter((itemId) => !ids.includes(itemId));
    said = fill(l.moved, { count: ids.length, list: l[to] });
  };
  const actions = $derived([
    { label: fill(l.addAll, { list: l.chosen }), ids: freeIn(available), to: "chosen", Icon: ChevronsRightStrokeIcon },
    { label: fill(l.add, { list: l.chosen }), ids: pickedIn(available), to: "chosen", Icon: ChevronRightStrokeIcon },
    { label: fill(l.add, { list: l.available }), ids: pickedIn(chosen), to: "available", Icon: ChevronLeftStrokeIcon },
    { label: fill(l.addAll, { list: l.available }), ids: freeIn(chosen), to: "available", Icon: ChevronsLeftStrokeIcon },
  ] as const);
</script>

{#snippet pane(list: TransferItem[], here: "available" | "chosen")}
  <Pane
    title={l[here]}
    items={list}
    picked={pickedIn(list)}
    onPick={(ids) => (picked = [...picked.filter((itemId) => !list.some((item) => item.id === itemId)), ...ids])}
    onMove={(ids) => move(ids, here === "available" ? "chosen" : "available")}
    {searchable}
    labels={l}
  />
{/snippet}

<div bind:this={ref} data-slot="transfer-list" class={cn("@container w-full", className)} {...rest}>
  <div class="flex flex-col gap-3 @[30rem]:flex-row @[30rem]:items-center">
    <div class="flex min-w-0 flex-1 *:flex-1">
      {@render pane(available, "available")}
    </div>
    <div class="flex justify-center gap-1 @[30rem]:flex-col">
      {#each actions as { label, ids, to, Icon } (label)}
        <IconButton
          size="sm"
          variant="secondary"
          aria-label={label}
          aria-disabled={ids.length === 0 || undefined}
          onclick={() => move([...ids], to)}
        >
          <Icon class="rotate-90 @[30rem]:rotate-0" />
        </IconButton>
      {/each}
    </div>
    <div class="flex min-w-0 flex-1 *:flex-1">
      {@render pane(chosen, "chosen")}
    </div>
  </div>
  <span role="status" class="sr-only">{said}</span>
</div>
