<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Popover, PopoverContent, PopoverTrigger } from "../popover";
  import SourceIcon from "./SourceIcon.svelte";
  import SourceList from "./SourceList.svelte";
  import { LABELS, type SourcesProps } from "./sources";

  /** Figma `Web / Sources` Type=Summary: up to three site icons and the count, opening the list in a popover. */
  let {
    ref = $bindable(null),
    items,
    onOpenChange,
    labels,
    class: className,
    open = $bindable(),
    ...rest
  }: WithRef<SourcesProps, "button"> = $props();

  const setOpen = (next: boolean) => {
    open = next;
    onOpenChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
</script>

{#if !(items.length === 0)}
  <Popover {open} onOpenChange={setOpen}>
    <PopoverTrigger>
      {#snippet child({ props })}
        <button
          {...props}
          bind:this={ref}
          type="button"
          data-slot="sources"
          class={cn(
            "inline-flex h-8 w-fit cursor-pointer items-center gap-2 rounded-full border border-line px-2.5 text-caption text-fg transition-colors hover:bg-muted data-[state=open]:bg-muted",
            className,
          )}
          {...rest}
        >
          <span aria-hidden="true" class="flex -space-x-1.5">
            {#each items.slice(0, 3) as source, i (`${i}-${source.title}`)}
              <SourceIcon {source} index={i} class="size-5 border border-bg" />
            {/each}
          </span>
          {l.count(items.length)}
        </button>
      {/snippet}
    </PopoverTrigger>
    <PopoverContent aria-label={l.list} class="w-80 max-w-[calc(100vw-2rem)] p-0">
      <SourceList {items} {labels} class="border-0 bg-transparent" />
    </PopoverContent>
  </Popover>
{/if}
