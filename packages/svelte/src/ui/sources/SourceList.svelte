<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import SourceRow from "./SourceRow.svelte";
  import { LABELS, type SourceListProps } from "./sources";

  /** Figma `Web / Sources` Type=List: icon, title and address of each source, in the order of the marks. */
  let { ref = $bindable(null), items, labels, class: className, ...rest }: WithRef<SourceListProps, "ol"> = $props();

  const l = $derived({ ...LABELS, ...labels });
</script>

<ol
  bind:this={ref}
  data-slot="source-list"
  role="list"
  aria-label={l.list}
  class={cn("flex w-full flex-col gap-0.5 rounded-lg border border-line bg-bg p-2", className)}
  {...rest}
>
  {#each items as source, i (`${i}-${source.title}`)}
    <li><SourceRow {source} index={i} newTab={l.newTab} showIndex /></li>
  {/each}
</ol>
