<script lang="ts">
  import { CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { Badge } from "../badge";
  import { type ComparisonTableProps, LABELS } from "./comparison-table";

  /** Plans or products next to each other, one feature per row. The names of the features stay in view when it scrolls sideways. */
  let {
    ref = $bindable(null),
    caption,
    columns,
    groups,
    labels,
    class: className,
    ...rest
  }: WithRef<ComparisonTableProps, "table"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const first = "sticky left-0 z-10 bg-bg";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div role="region" aria-label={caption} tabindex={0} class="relative w-full overflow-x-auto rounded-lg border border-line bg-bg">
  <table
    bind:this={ref}
    data-slot="comparison-table"
    class={cn("w-full border-separate border-spacing-0 text-left text-small text-fg", className)}
    {...rest}
  >
    <caption class="sr-only">{caption}</caption>
    <thead>
      <tr>
        <td class={cn(first, "w-36 min-w-36 border-b border-line sm:w-56")}><span class="sr-only">{l.feature}</span></td>
        {#each columns as column (column.id)}
          <th scope="col" class={cn("min-w-32 border-b border-line p-4 text-center align-top font-regular", column.badge && "bg-surface")}>
            <span class="flex flex-col items-center gap-1">
              <span class="flex min-h-5 flex-wrap items-center justify-center gap-1.5 text-body font-semibold">
                {column.name}
                {#if column.badge}
                  <Badge>
                    {column.badge}
                  </Badge>
                {/if}
              </span>
              {#if column.detail}
                <span class="text-caption text-fg-muted"><Render node={column.detail} /></span>
              {/if}
              {#if column.action}
                <span class="mt-2 w-full"><Render node={column.action} /></span>
              {/if}
            </span>
          </th>
        {/each}
      </tr>
    </thead>
    {#each groups as group, g (group.title ?? g)}
      <tbody>
        {#if group.title}
          <tr>
            <th scope="rowgroup" class={cn(first, "border-b border-line px-4 pt-5 pb-2 text-caption font-semibold text-fg-muted")}>
              {group.title}
            </th>
            {#each columns as column (column.id)}
              <td class={cn("border-b border-line", column.badge && "bg-surface")}></td>
            {/each}
          </tr>
        {/if}
        {#each group.rows as row, r (row.label)}
          {@const line = !(g === groups.length - 1 && r === group.rows.length - 1) && "border-b border-line"}
          <tr>
            <th scope="row" class={cn(first, line, "px-4 py-3 align-middle font-regular")}>
              {row.label}{#if row.detail}
                <span class="block text-caption text-fg-muted">{row.detail}</span>
              {/if}
            </th>
            {#each columns as column (column.id)}
              {@const value = row.values[column.id] ?? false}
              <td class={cn(line, "px-4 py-3 text-center align-middle", column.badge && "bg-surface")}>
                {#if typeof value === "boolean"}
                  {#if value}
                    <CheckStrokeIcon aria-hidden="true" class="mx-auto size-4.5 text-link" />
                  {:else}
                    <MinusStrokeIcon aria-hidden="true" class="mx-auto size-4 text-fg-subtle" />
                  {/if}
                  <span class="sr-only">{value ? l.yes : l.no}</span>
                {:else}
                  <Render node={value} />
                {/if}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    {/each}
  </table>
</div>
