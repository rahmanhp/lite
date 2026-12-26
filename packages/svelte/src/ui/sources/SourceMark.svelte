<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Popover, PopoverContent, PopoverTrigger } from "../popover";
  import SourceRow from "./SourceRow.svelte";
  import { LABELS, type SourceMarkProps } from "./sources";

  /** Figma `Web / Sources` Type=Inline: a 20px number after the sentence it supports; it opens that one source. */
  let { ref = $bindable(null), source, number = 1, labels, class: className, ...rest }: WithRef<SourceMarkProps, "button"> = $props();

  const l = $derived({ ...LABELS, ...labels });
</script>

<Popover>
  <PopoverTrigger>
    {#snippet child({ props })}
      <button
        {...props}
        bind:this={ref}
        type="button"
        data-slot="source-mark"
        aria-label={l.mark(number, source.title)}
        class={cn(
          "relative inline-flex size-5 cursor-pointer items-center justify-center rounded-sm bg-muted align-middle text-caption font-medium text-fg-muted tabular-nums transition-colors before:absolute before:-inset-0.5 hover:text-fg data-[state=open]:text-fg",
          className,
        )}
        {...rest}
      >
        {number}
      </button>
    {/snippet}
  </PopoverTrigger>
  <PopoverContent aria-label={l.mark(number, source.title)} class="w-70 p-2">
    <SourceRow {source} index={number - 1} newTab={l.newTab} showIndex={false} />
  </PopoverContent>
</Popover>
