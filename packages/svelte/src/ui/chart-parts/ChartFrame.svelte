<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { ChartFrameProps } from "./chart-parts";

  /** The card: title, plot, legend and the table with every number. */
  let {
    ref = $bindable(null),
    title,
    description,
    showTable,
    table,
    class: className,
    children,
    ...rest
  }: WithRef<ChartFrameProps, "figure"> = $props();
</script>

<figure
  bind:this={ref}
  class={cn("relative flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left", className)}
  {...rest}
>
  <figcaption class="flex flex-col gap-0.5">
    <span class="text-small font-semibold text-fg">{title}</span>
    {#if description}
      <span class="text-caption text-fg-muted"><Render node={description} /></span>
    {/if}
  </figcaption>
  {@render children?.()}
  <div class={showTable ? "overflow-x-auto" : "sr-only"}>
    <table class="w-full text-caption text-fg-muted">
      <caption class="sr-only">{title}</caption>
      <thead>
        <tr class="border-b border-line">
          {#each table.columns as column, i}
            <th scope="col" class={cn("py-1.5 font-medium", i === 0 ? "pr-3 text-left" : "pl-3 text-right")}>{column}</th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each table.rows as row, i}
          <tr class="border-b border-line last:border-0">
            <th scope="row" class="py-1.5 pr-3 text-left font-regular text-fg">{row.label}</th>
            {#each row.cells as cell, j}
              <td class="py-1.5 pl-3 text-right tabular-nums">{cell}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</figure>
